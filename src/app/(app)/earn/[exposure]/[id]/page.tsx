import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense, type ReactNode } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { CuratedVaultTable } from "@/components/dashboard/CuratedVaultTable";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FixedYieldTable } from "@/components/dashboard/FixedYieldTable";
import { HyloDetails } from "@/components/dashboard/HyloDetails";
import type { Info } from "@/components/dashboard/InfoButton";
import { JlpAssetTable } from "@/components/dashboard/JlpAssetTable";
import { LendingTable } from "@/components/dashboard/LendingTable";
import { EventList } from "@/components/dashboard/MarketLists";
import { Notice } from "@/components/dashboard/Notice";
import { describeFee } from "@/components/dashboard/OpportunityTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { SafetyBreakdown } from "@/components/dashboard/SafetyBreakdown";
import { StatCard } from "@/components/dashboard/StatCard";
import { LINE_CHART_HEIGHT, LINE_CHART_PHONE_HEIGHT, NEWS_LIST_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import type { BlockSize } from "@/components/loading/blockSize";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { AddressLine } from "@/components/shell/AddressLine";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatPrice, formatRatio, formatUsd } from "@/lib/format";
import { LENDING_ASSETS } from "@/lib/lendingAssets";
import { rewardShare } from "@/lib/weigh";
import { EXPOSURES, rankingYield, SAFETY_METHOD } from "@/lib/yieldFinder";
import { orNull } from "@/server/dataFailure";
import { getDailyPrices } from "@/server/coingecko/history";
import { getCoinEvents } from "@/server/coingecko/insights";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { getOpportunities, type ScoredOpportunity } from "@/server/earn/opportunities";
import { platformOf } from "@/server/earn/platforms";
import type { Exit } from "@/server/earn/types";
import { getFixedYieldMarkets, getUnderlyingChecks } from "@/server/fixedYield/exponent";
import { getHyloState } from "@/server/hylo/state";
import { getAssetVaults } from "@/server/lending/kaminoVaults";
import { getAssetRates } from "@/server/lending/rates";
import { getJlpPool } from "@/server/perps/jlp";
import styles from "../../earn.module.css";

const HISTORY_DAYS = 90;

const STAGES: Stage[] = [
  { id: "option", label: "Option and safety", source: "Solana and CoinGecko onchain tokens" },
  { id: "history", label: "Price history", source: "CoinGecko price charts" },
  { id: "details", label: "Details", source: "Kamino, Jupiter, Save, Project 0, Exponent, Hylo and Solana" },
  { id: "events", label: "Platform events", source: "CoinGecko coin insights" },
];

const INFO = {
  apy: {
    about: "What this option pays in a year, and what that figure is based on. Rewards are extras the platform adds; they can stop at any time.",
    method:
      "For a pool of two tokens, the yearly loss from their prices moving apart is estimated from the last 30 days. Rates with different bases do not compare one for one.",
  },
  safety: { about: "Solwise's own safety score for this option. The breakdown below shows each part.", method: SAFETY_METHOD },
  size: {
    about: "How much money is in it now, and how much can leave at once.",
  },
  breakdown: {
    about: "Each part of the safety score and the figure behind it. A part with no figure is left out and the others count for more.",
    method: SAFETY_METHOD,
  },
  fees: {
    about: "The fees the platform publishes. Yearly fees and cuts of the yield are already taken out of the yield shown.",
  },
  history: {
    about: "The price over the last 90 days of the token you hold, or of the token it turns back into.",
  },
  details: { about: "What the platform reports about this option beyond its rate." },
  events: {
    about: "The latest notes CoinGecko writes about the platform behind this option, newest first, such as an exploit, a paused market or a new product.",
    method: "Read from the platform token's CoinGecko notes. A platform with no token there has no notes.",
  },
} satisfies Record<string, Info>;

/**
 * The option the URL names, read once per request for both the metadata and the page. An option missing while a source
 * failed may be in that source, so it is a data error the reader can retry, not a page that does not exist. */
const findOption = cache(async (exposure: string, id: string): Promise<ScoredOpportunity> => {
  const choice = EXPOSURES.find((entry) => entry.id === exposure);
  if (!choice) notFound();
  const { rows, unavailable } = await getOpportunities(choice.id);
  const option = rows.find((row) => row.id === id);
  if (option) return option;
  if (unavailable.length) throw new Error(`Option ${id} not found while ${unavailable.join(", ")} could not be read`);
  notFound();
});

export async function generateMetadata({ params }: PageProps<"/earn/[exposure]/[id]">): Promise<Metadata> {
  const { exposure, id } = await params;
  const option = await findOption(exposure, id);
  return { title: `${option.name}, ${option.platform}` };
}

/**
 * Tokens whose price the chart could show, best first: the one held, the one that decides the score, then what the
 * position redeems into. The first with a CoinGecko coin page is charted. */
function chartCandidates(option: ScoredOpportunity): string[] {
  const scoredIndex = option.scoredBy ? option.underlyingLabels.indexOf(option.scoredBy) : -1;
  return [option.heldMint, option.underlyingMints[scoredIndex], ...option.underlyingMints].filter((mint): mint is string => Boolean(mint));
}

async function priceHistory(option: ScoredOpportunity) {
  const candidates = chartCandidates(option);
  const tokens = await getOnchainTokens(candidates);
  const mint = candidates.find((candidate) => tokens[candidate]?.coinId);
  if (!mint) return null;
  const inSol = option.exposure === "sol" && mint === option.heldMint;
  const symbol = tokens[mint].symbol;
  return { inSol, symbol, points: await getDailyPrices(tokens[mint].coinId!, HISTORY_DAYS, inSol ? "sol" : "usd") };
}

/** The platform's own detail for this kind of option, or null when there is nothing beyond the rate. */
async function kindDetails(option: ScoredOpportunity): Promise<ReactNode> {
  const asset = LENDING_ASSETS.find((entry) => entry.label === option.underlyingLabels[0]);
  switch (option.kind) {
    case "lending":
      return asset ? <LendingTable rates={await getAssetRates(asset)} /> : null;
    case "vault": {
      if (!asset) return null;
      const vault = (await getAssetVaults(asset)).filter((entry) => entry.address === option.address);
      return vault.length ? <CuratedVaultTable vaults={vault} /> : null;
    }
    case "fixed": {
      const market = (await getFixedYieldMarkets()).filter((entry) => entry.ptMint === option.address);
      return market.length ? <FixedYieldTable markets={market} checks={await getUnderlyingChecks(market)} /> : null;
    }
    case "perp-lp":
      return <JlpAssetTable assets={(await getJlpPool()).assets.filter((entry) => entry.weight > 0 || entry.targetWeight > 0)} />;
    case "stablecoin-pool":
      return <HyloDetails state={await getHyloState()} />;
    default:
      return null;
  }
}

/** At most three tokens are named, so the sentence keeps to the card; the detail panel lists them all. */
const NAMED_TOKENS = 3;

function redeemsInto(labels: string[]): string {
  if (!labels.length) return "";
  const more = labels.length - NAMED_TOKENS;
  return `It redeems into ${labels.slice(0, NAMED_TOKENS).join(", ")}${more > 0 ? ` and ${more} more` : ""}.`;
}

/** How much can leave at once, in words. */
function exitSentence(exit: Exit): string {
  if (exit.kind === "pool") return "Liquidity can be removed at any time.";
  if (exit.kind === "sell") return exit.liquidityUsd === null ? "There is no pool to sell it into." : `Its pools could absorb about ${formatUsd(exit.liquidityUsd)} of selling.`;
  const parts = [
    ...(exit.availableUsd !== null ? [`${formatUsd(exit.availableUsd)} can leave now`] : []),
    ...(exit.utilization !== null ? [`${formatPercent(exit.utilization)} is lent out`] : []),
    ...(exit.queuedUsd ? [`${formatUsd(exit.queuedUsd)} is waiting to withdraw`] : []),
  ];
  return parts.length ? `${parts.join(", ")}.` : "How much can leave at once is not known.";
}

/** The yield's basis and its parts in words: the rate now, staking and reward shares, and the cost of price moves. */
function yieldSentence(option: ScoredOpportunity): string {
  return [
    `${option.apyBasis}.`,
    ...(option.apy7d !== null && option.apy !== null ? [`Right now it pays ${formatPercent(option.apy)}.`] : []),
    ...(option.stakingApy !== undefined ? [`It includes ${formatPercent(option.stakingApy)} a year from staking.`] : []),
    ...(option.rewardsApy
      ? [`It includes ${formatPercent(option.rewardsApy)} a year in rewards, ${formatPercent(rewardShare(option) * 100)} of the yield, which can stop.`]
      : []),
    ...(option.priceMoveLoss !== undefined ? [`Price moves cost about ${formatPercent(option.priceMoveLoss)} a year at full range.`] : []),
    ...(option.apyUncertainty !== undefined ? [`Measured to within ±${option.apyUncertainty.toFixed(2)} points.`] : []),
  ].join(" ");
}

const DETAIL_TITLES: Partial<Record<ScoredOpportunity["kind"], string>> = {
  lending: "Every market for this token",
  vault: "Vault performance",
  fixed: "Market and underlying",
  "perp-lp": "JLP basket",
  "stablecoin-pool": "What backs the Earn Pool",
};

/** Three headed tables: five collateral pools, five leveraged tokens, and the LST check at the table's 200px minimum. */
const HYLO_DETAILS_HEIGHT = 1077;

/**
 * One table that fills the box and scrolls, except Hylo's three stacked tables, whose height is that of its fixed set of
 * pools and LSTs and grows only if Hylo adds one. */
function detailSize(kind: ScoredOpportunity["kind"]): BlockSize {
  return kind === "stablecoin-pool" ? { height: HYLO_DETAILS_HEIGHT, fit: "grow" } : { height: tableHeight(4) };
}

async function OptionDetail({ params }: Pick<PageProps<"/earn/[exposure]/[id]">, "params">) {
  const { exposure, id } = await params;
  const option = findOption(exposure, id);
  const loaded = await option;
  const headline = rankingYield(loaded);
  const history = option.then(priceHistory);
  const details = option.then(kindDetails);
  const paused = loaded.kind === "stablecoin-pool" ? getHyloState().then((state) => state.protocolPaused) : Promise.resolve(false);
  const platform = platformOf(loaded.platform);
  const events = platform ? orNull(getCoinEvents(platform.coinId)) : Promise.resolve(null);

  return (
    <StageProvider key={loaded.id} stages={DETAIL_TITLES[loaded.kind] ? STAGES : STAGES.filter((stage) => stage.id !== "details")}>
      <PageHeader title={loaded.name}>
        <StageTrace />
      </PageHeader>
      <AddressLine label={loaded.platform} address={loaded.address} copyLabel={`${loaded.name} address`} />
      <Suspense fallback={null}>
        <StagePanel stage="option" load={paused}>
          {(isPaused) =>
            isPaused ? (
              <Notice title="Hylo is paused">
                Hylo&apos;s protocol pause is on, so its Earn Pool pays no yield and hyUSD cannot be minted or redeemed with Hylo.
              </Notice>
            ) : null
          }
        </StagePanel>
      </Suspense>
      <div className={grid.stats}>
        <StatCard
          icon="CurrencyDollarBulk"
          title="Yield"
          info={INFO.apy}
          value={headline === null ? undefined : formatPercent(headline)}
          unit={loaded.apy7d === null ? "a year" : "a year, 7-day average"}
          empty="No figure"
          sentence={yieldSentence(loaded)}
        />
        <StatCard
          icon="ShieldBulk"
          title="Safety"
          info={INFO.safety}
          value={loaded.safety.score === null ? undefined : `${loaded.safety.score}%`}
          unit="safety"
          tag={{ label: loaded.safety.band.label, tone: loaded.safety.band.tone }}
          empty="Not scored"
          sentence={[
            ...(loaded.safety.cap ? [`Warning: ${loaded.safety.cap}.`] : []),
            loaded.scoredBy ? `It rates ${loaded.scoredBy}, not the platform.` : "Solwise's own score of this option.",
            !loaded.safety.parts.length
              ? "The panel below says why it has no score."
              : loaded.safety.score === null
                ? "Too few figures could be read to score it; the parts that were read are below."
                : "The breakdown below shows each part.",
          ].join(" ")}
        />
        <StatCard
          icon="Stack2Bulk"
          title="Size and exit"
          info={INFO.size}
          value={loaded.sizeUsd === null ? undefined : formatUsd(loaded.sizeUsd)}
          unit="in it"
          empty="Size unknown"
          sentence={`${exitSentence(loaded.exit)} ${redeemsInto(loaded.underlyingLabels)}`.trim()}
        />
      </div>
      <div className={grid.pair}>
        <Panel icon="ShieldBulk" title="Safety breakdown" info={INFO.breakdown}>
          {loaded.safety.parts.length ? (
            <SafetyBreakdown safety={loaded.safety} />
          ) : (
            <EmptyState icon="ShieldBulk">
              {loaded.safety.cap
                ? `Not scored. Warning on what it redeems into: ${loaded.safety.cap}`
                : "Not scored: there is too little data on it or on what it redeems into"}
            </EmptyState>
          )}
        </Panel>
        <Panel icon="ReceiptDollarBulk" title="Fees" info={INFO.fees}>
          {loaded.fees === null ? (
            <EmptyState icon="ReceiptDollarBulk">The platform publishes no fee Solwise can read</EmptyState>
          ) : loaded.fees.length ? (
            <ul className={styles.fees}>
              {loaded.fees.map((fee) => (
                <li key={fee.label}>{describeFee(fee)}</li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="ReceiptDollarBulk">No fees</EmptyState>
          )}
        </Panel>
      </div>
      <Panel icon="ChartLineBulk" title={`Price, last ${HISTORY_DAYS} days`} info={INFO.history}>
        <LoadBlock stage="history" height={LINE_CHART_HEIGHT} phoneHeight={LINE_CHART_PHONE_HEIGHT} load={history}>
          {(chart) => {
            if (!chart || chart.points.length < 2) return <EmptyState icon="ChartLineBulk">CoinGecko has no price history for it</EmptyState>;
            const prices = chart.points.map((point) => point.price);
            const label = (value: number) => (chart.inSol ? formatRatio(value, "SOL") : formatPrice(value));
            return (
              <LineChart
                description={`${chart.symbol} price over the last ${HISTORY_DAYS} days`}
                unit={chart.inSol ? "SOL" : undefined}
                points={chart.points.map((point) => ({ time: point.time, value: point.price }))}
                ticks={niceTicks(Math.min(...prices), Math.max(...prices)).map((value) => ({ value, label: label(value) }))}
              />
            );
          }}
        </LoadBlock>
      </Panel>
      {DETAIL_TITLES[loaded.kind] && (
        <Panel icon="ListBulk" title={DETAIL_TITLES[loaded.kind]!} info={INFO.details}>
          <LoadBlock stage="details" {...detailSize(loaded.kind)} load={details}>
            {(content) => content ?? <EmptyState icon="ListBulk">No more detail from the platform</EmptyState>}
          </LoadBlock>
        </Panel>
      )}
      <Panel icon="NewsBulk" title="Platform events" info={INFO.events}>
        <LoadBlock stage="events" height={NEWS_LIST_HEIGHT} load={events}>
          {(found) => (
            <EventList
              events={found ?? []}
              empty={!platform ? "This platform has no token on CoinGecko, so it has no events" : found ? "No events for this platform yet" : "Its events are unavailable right now"}
            />
          )}
        </LoadBlock>
      </Panel>
    </StageProvider>
  );
}

export default function OptionPage({ params }: PageProps<"/earn/[exposure]/[id]">) {
  return (
    <Suspense
      fallback={
        <StageProvider stages={STAGES}>
          <PageHeader title="Option">
            <StageTrace />
          </PageHeader>
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </StageProvider>
      }
    >
      <OptionDetail params={params} />
    </Suspense>
  );
}
