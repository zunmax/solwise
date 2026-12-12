import {
  ChartLineData01Icon,
  DollarCircleIcon,
  Layers01Icon,
  Money03Icon,
  SearchList01Icon,
  Shield01Icon,
} from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { CopyAddress } from "@/components/dashboard/CopyAddress";
import { CuratedVaultTable } from "@/components/dashboard/CuratedVaultTable";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FixedYieldTable } from "@/components/dashboard/FixedYieldTable";
import { HyloDetails } from "@/components/dashboard/HyloDetails";
import type { Info } from "@/components/dashboard/InfoButton";
import { JlpAssetTable } from "@/components/dashboard/JlpAssetTable";
import { LendingTable } from "@/components/dashboard/LendingTable";
import { Notice } from "@/components/dashboard/Notice";
import { describeFee } from "@/components/dashboard/OpportunityTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { SafetyBreakdown } from "@/components/dashboard/SafetyBreakdown";
import { StatCard } from "@/components/dashboard/StatCard";
import { LoadingBar } from "@/components/loading/LoadingBar";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatPrice, formatRatio, formatUsd } from "@/lib/format";
import { LENDING_ASSETS } from "@/lib/lendingAssets";
import { EXPOSURES, SAFETY_METHOD } from "@/lib/yieldFinder";
import { getDailyPrices } from "@/server/coingecko/history";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { getOpportunities, rankingYield, type ScoredOpportunity } from "@/server/earn/opportunities";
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
];

const INFO = {
  apy: {
    about:
      "What this option pays a year, with compounding except for pool fees, which are a simple rate, and what that figure is based on. Where the platform publishes a 7-day average, that leads and the current rate is shown beside it. Rewards are incentives the platform or a partner adds; they can end at any time, and some are paid in tokens whose price can fall. For a pool of two tokens that move apart, the expected yearly loss to price moves is estimated from the last 30 days: the yearly variance of the price ratio's daily log returns divided by 8, for a full-range position; a concentrated range loses more. Different bases do not compare one for one.",
  },
  safety: { about: "Solwise's own safety score for this option. The breakdown below shows each part.", method: SAFETY_METHOD },
  size: {
    about:
      "How much money is in this market, vault, pool or token now, and how much can leave at once: money not lent out for a lending market, what waits in a vault's withdrawal queue, or how much DEX pools can absorb for a token.",
  },
  breakdown: {
    about: "Each part of the safety score with the figure behind it. A part CoinGecko has no figure for is left out, and the others count for more.",
    method: SAFETY_METHOD,
  },
  fees: {
    about:
      "Fees the platform takes, as it publishes them. A cut of yield or a yearly fee is already taken out of the yield shown; a swap fee is what the pool charges traders, which is where a pool's yield comes from.",
  },
  history: {
    about: "The price over the last 90 days of the token you hold, or, when CoinGecko has no page for it, of the token that decides its safety or that it redeems into.",
  },
  details: { about: "What the platform reports about this option beyond its rate." },
} satisfies Record<string, Info>;

async function findOption(exposure: string, id: string): Promise<ScoredOpportunity> {
  const choice = EXPOSURES.find((entry) => entry.id === exposure);
  if (!choice) notFound();
  const option = (await getOpportunities(choice.id)).rows.find((row) => row.id === id);
  if (!option) notFound();
  return option;
}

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

/** At most three tokens are named, so the note keeps to one line; the detail panel lists them all. */
const NAMED_TOKENS = 3;

function redeemsInto(labels: string[]): string {
  if (!labels.length) return "Token held";
  const more = labels.length - NAMED_TOKENS;
  return `Redeems into ${labels.slice(0, NAMED_TOKENS).join(", ")}${more > 0 ? ` and ${more} more` : ""}`;
}

/** How much can leave at once, as stat card figures. */
function exitMetrics(exit: Exit): { value: string; label: string }[] {
  if (exit.kind === "pool") return [{ value: "Any time", label: "Remove liquidity" }];
  if (exit.kind === "sell") return [{ value: exit.liquidityUsd === null ? "No pool" : formatUsd(exit.liquidityUsd), label: "To sell into" }];
  return [
    ...(exit.availableUsd !== null ? [{ value: formatUsd(exit.availableUsd), label: "Can leave now" }] : []),
    ...(exit.utilization !== null ? [{ value: formatPercent(exit.utilization), label: "Lent out" }] : []),
    ...(exit.queuedUsd ? [{ value: formatUsd(exit.queuedUsd), label: "Waiting to withdraw" }] : []),
  ];
}

const DETAIL_TITLES: Partial<Record<ScoredOpportunity["kind"], string>> = {
  lending: "Every market for this token",
  vault: "Vault performance",
  fixed: "Market and underlying",
  "perp-lp": "JLP basket",
  "stablecoin-pool": "What backs the Earn Pool",
};

async function OptionDetail({ params }: Pick<PageProps<"/earn/[exposure]/[id]">, "params">) {
  const { exposure, id } = await params;
  const option = findOption(exposure, id);
  const loaded = await option;
  const headline = rankingYield(loaded);
  const history = option.then(priceHistory);
  const details = option.then(kindDetails);
  const paused = loaded.kind === "stablecoin-pool" ? getHyloState().then((state) => state.protocolPaused) : Promise.resolve(false);

  return (
    <StageProvider stages={DETAIL_TITLES[loaded.kind] ? STAGES : STAGES.filter((stage) => stage.id !== "details")}>
      <PageHeader title={loaded.name} />
      <p className={styles.subtitle}>
        {loaded.platform}
        <CopyAddress address={loaded.address} label={`${loaded.name} address`} showAddress />
      </p>
      <StageBar />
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
          icon={DollarCircleIcon}
          title="Yield"
          note={loaded.apyBasis}
          info={INFO.apy}
          metrics={[
            { value: headline === null ? "No figure" : formatPercent(headline), label: loaded.apy7d === null ? "A year" : "7-day average" },
            ...(loaded.apy7d !== null && loaded.apy !== null ? [{ value: formatPercent(loaded.apy), label: "Now" }] : []),
            ...(loaded.stakingApy !== undefined ? [{ value: formatPercent(loaded.stakingApy), label: "Of it staking" }] : []),
            ...(loaded.priceMoveLoss !== undefined ? [{ value: `−${formatPercent(loaded.priceMoveLoss)}`, label: "Price moves, full range" }] : []),
            ...(loaded.rewardsApy ? [{ value: formatPercent(loaded.rewardsApy), label: "Of it in rewards" }] : []),
            ...(loaded.apyUncertainty !== undefined ? [{ value: `±${loaded.apyUncertainty.toFixed(2)}`, label: "Uncertainty" }] : []),
          ]}
        />
        <StatCard
          icon={Shield01Icon}
          title="Safety"
          note={loaded.scoredBy ? `Rates ${loaded.scoredBy}, not the platform` : "Solwise's own score"}
          info={INFO.safety}
          badge={{ label: loaded.safety.band.label, tone: loaded.safety.band.tone }}
          metrics={[{ value: loaded.safety.score === null ? "Not scored" : `${loaded.safety.score}%`, label: loaded.safety.cap ?? "Score" }]}
        />
        <StatCard
          icon={Layers01Icon}
          title="Size and exit"
          note={redeemsInto(loaded.underlyingLabels)}
          info={INFO.size}
          metrics={[{ value: loaded.sizeUsd === null ? "Unknown" : formatUsd(loaded.sizeUsd), label: "In it" }, ...exitMetrics(loaded.exit)]}
        />
      </div>
      <div className={grid.pair}>
        <Panel icon={Shield01Icon} title="Safety breakdown" info={INFO.breakdown}>
          {loaded.safety.parts.length ? (
            <SafetyBreakdown safety={loaded.safety} />
          ) : (
            <EmptyState icon={Shield01Icon}>
              {loaded.safety.cap
                ? `Not scored. Warning on what it redeems into: ${loaded.safety.cap}`
                : "Not scored: there is too little data on it or on what it redeems into"}
            </EmptyState>
          )}
        </Panel>
        <Panel icon={Money03Icon} title="Fees" info={INFO.fees}>
          {loaded.fees === null ? (
            <EmptyState icon={Money03Icon}>The platform publishes no fee Solwise can read</EmptyState>
          ) : loaded.fees.length ? (
            <ul className={styles.fees}>
              {loaded.fees.map((fee) => (
                <li key={fee.label}>{describeFee(fee)}</li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Money03Icon}>No fees</EmptyState>
          )}
        </Panel>
      </div>
      <Panel icon={ChartLineData01Icon} title={`Price, last ${HISTORY_DAYS} days`} info={INFO.history}>
        <Suspense fallback={<BlockSkeleton height={406} />}>
          <StagePanel stage="history" load={history}>
            {(chart) => {
              if (!chart || chart.points.length < 2) return <EmptyState icon={ChartLineData01Icon}>CoinGecko has no price history for it</EmptyState>;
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
          </StagePanel>
        </Suspense>
      </Panel>
      {DETAIL_TITLES[loaded.kind] && (
        <Panel icon={SearchList01Icon} title={DETAIL_TITLES[loaded.kind]!} info={INFO.details}>
          <Suspense fallback={<BlockSkeleton height={44 + 64 * 4} />}>
            <StagePanel stage="details" load={details}>
              {(content) => content ?? <EmptyState icon={SearchList01Icon}>No more detail from the platform</EmptyState>}
            </StagePanel>
          </Suspense>
        </Panel>
      )}
    </StageProvider>
  );
}

export default function OptionPage({ params }: PageProps<"/earn/[exposure]/[id]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Option" />
          <LoadingBar label="Option and safety" />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <OptionDetail params={params} />
    </Suspense>
  );
}
