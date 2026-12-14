import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import { OpportunityTable } from "@/components/dashboard/OpportunityTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerSentence } from "@/components/dashboard/PlannerSentence";
import { PlatformTable } from "@/components/dashboard/PlatformTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageMarker } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { LinkSelect } from "@/components/ui/LinkSelect";
import { formatPercent, formatUsd } from "@/lib/format";
import { EXPOSURES, RISK_LEVELS, SAFETY_METHOD } from "@/lib/yieldFinder";
import { section } from "@/server/apiResponse";
import { getCoinDetails } from "@/server/coingecko/coinDetails";
import { getTradingDays } from "@/server/coingecko/history";
import { highestYield, loadOpportunities, rankingYield, safestOption, scoreOpportunities } from "@/server/earn/opportunities";
import { EARN_PLATFORMS } from "@/server/earn/platforms";

export const metadata: Metadata = { title: "Yield finder" };

const STAGES: Stage[] = [
  { id: "rates", label: "Platform rates", source: "Kamino, Jupiter, Save, Project 0, Exponent, Hylo and Solana" },
  { id: "options", label: "Safety scores", source: "CoinGecko onchain tokens" },
  { id: "platforms", label: "Platforms", source: "CoinGecko coin pages" },
];

const INFO = {
  best: {
    about: "The highest yield shown that has a safety score, no warning and at least $1M in it. Check what the rate is based on before you compare.",
  },
  safest: {
    about: "The option with the best safety score that also meets the Safe rule.",
    method: SAFETY_METHOD,
  },
  count: {
    about: "How many options match, and how much money sits in them on Solana.",
    method:
      "Safe needs a safety score of 75% or more, at least $10M in it, and money free to leave. Balanced needs 55% or more, or no score and no warning, and at least $1M. Everything shows all, warnings included.",
  },
  table: {
    about: "Every way to earn with this kind of token on Solana, highest yield first. Open an option to see its safety and details.",
    method:
      "Each yield is a yearly rate and says what it is based on, such as a 7-day average, the current rate or a fixed rate. Pool yields are fees before losses from price moves. Exit is how much can be taken out at once.",
  },
  platforms: {
    about: "The platforms behind these options, biggest first. A bigger platform has more at stake, but size does not prove it is safe.",
    method: "Size is the money locked in the platform (TVL). The token figure is the platform token's market cap divided by that.",
  },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "earn-controls", title: "Choose what you hold and your risk", text: "Tap the underlined words to say what you hold, dollars, SOL, BTC or a mix, and which options to see. Safe shows only those that pass Solwise's strictest rule." },
  { target: "earn-highest", title: "The highest yield", text: "The best rate shown with a safety score, no warning and at least $1M in it. A higher rate usually means more risk." },
  { target: "earn-safest", title: "The safest option", text: "The option with the best safety score. A good place to start if you are new." },
  { target: "earn-table", title: "Every way to earn", text: "All options, highest yield first, with their safety, how much can leave at once, fees and size. Open a row for its full details." },
  { target: "earn-platforms", title: "Who runs them", text: "The platforms behind these options, biggest first. A bigger platform has more at stake, but size does not prove it is safe." },
];

/** How each choice reads inside the sentence "I hold … and want to see … options". */
const HOLDING_WORDS: Record<(typeof EXPOSURES)[number]["id"], string> = { dollar: "dollars", sol: "SOL", btc: "BTC", mixed: "a mix of tokens" };
const RISK_WORDS: Record<(typeof RISK_LEVELS)[number]["id"], string> = { safe: "safe", balanced: "balanced", all: "all" };

/** The finder's two choices as one sentence; each choice is a link that keeps the other. */
function EarnSentence({ exposureId, riskId }: { exposureId: string; riskId: string }) {
  const href = (exposure: string, risk: string) => `/earn?${new URLSearchParams({ exposure, risk })}`;
  return (
    <PlannerSentence tour="earn-controls">
      I hold{" "}
      <LinkSelect label="I hold" selected={exposureId} options={EXPOSURES.map((entry) => ({ id: entry.id, label: HOLDING_WORDS[entry.id], href: href(entry.id, riskId) }))} />{" "}
      and want to see{" "}
      <LinkSelect label="Risk level" selected={riskId} options={RISK_LEVELS.map((entry) => ({ id: entry.id, label: RISK_WORDS[entry.id], href: href(exposureId, entry.id) }))} />{" "}
      options.
    </PlannerSentence>
  );
}

const pick = <T extends { id: string }>(choices: readonly T[], value: string | string[] | undefined, fallback: T) =>
  choices.find((choice) => choice.id === value) ?? fallback;

async function Finder({ searchParams }: Pick<PageProps<"/earn">, "searchParams">) {
  const query = await searchParams;
  const exposure = pick(EXPOSURES, query.exposure, EXPOSURES[0]);
  const risk = pick(RISK_LEVELS, query.risk, RISK_LEVELS[1]);
  const sourced = loadOpportunities(exposure.id);
  const options = sourced
    .then(scoreOpportunities)
    .then((result) => ({ ...result, rows: result.rows.filter((row) => risk.includes(row)) }));
  const platforms = getCoinDetails(EARN_PLATFORMS.map((platform) => platform.coinId));

  /** Platform TVL and token age are an extra line on each row, so the table still loads when CoinGecko's coin pages fail. */
  const tableData = Promise.all([
    options,
    section(platforms.then(Object.values)),
    section(Promise.all(EARN_PLATFORMS.map((platform) => getTradingDays(platform.coinId)))),
  ]).then(([result, coins, ages]) => ({
    rows: result.rows,
    platformFacts: Object.fromEntries(
      EARN_PLATFORMS.map((platform, index) => [
        platform.coinId,
        {
          tvlUsd: coins.status === "ok" ? (coins.items.find((coin) => coin.coinId === platform.coinId)?.tvlUsd ?? null) : null,
          tokenAgeDays: ages.status === "ok" ? ages.items[index] : null,
        },
      ]),
    ),
  }));

  return (
    <StageProvider key={`${exposure.id}:${risk.id}`} stages={STAGES}>
      <PageHeader title="Yield finder">
        <StageTrace />
      </PageHeader>
      <PageTour id="earn" steps={TOUR} />
      <EarnSentence exposureId={exposure.id} riskId={risk.id} />
      <Suspense fallback={null}>
        <StageMarker stage="rates" load={sourced} />
      </Suspense>
      <div className={grid.stats}>
        <LoadBlock stage="options" height={STAT_CARD_HEIGHT} load={options}>
          {({ rows }) => {
            const best = highestYield(rows);
            return (
              <StatCard
                icon="CrownBulk"
                title="Highest yield"
                term="yield"
                tour="earn-highest"
                info={INFO.best}
                value={best ? formatPercent(rankingYield(best)!) : undefined}
                unit="a year"
                tag={best ? { label: `Safety ${best.safety.score}%`, tone: best.safety.band.tone } : undefined}
                empty="No option to show"
                sentence={
                  best
                    ? `${best.name} (${best.platform}) pays the most of the scored options with $1M or more and no warning.`
                    : "No option here has a safety score, no warning and $1M or more in it."
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="options" height={STAT_CARD_HEIGHT} load={options}>
          {({ rows }) => {
            const top = safestOption(rows);
            const yearly = top ? rankingYield(top) : null;
            return (
              <StatCard
                icon="ShieldBulk"
                title="Safest"
                term="safety"
                tour="earn-safest"
                info={INFO.safest}
                value={top ? `${top.safety.score}%` : undefined}
                unit="safety"
                tag={top ? { label: yearly === null ? "No yield figure" : `${formatPercent(yearly)} a year`, tone: "neutral" } : undefined}
                empty="No option to show"
                sentence={
                  top
                    ? `${top.name} (${top.platform}) scores best of the options that pass the Safe rule.`
                    : "None of these options passes the Safe rule."
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="options" height={STAT_CARD_HEIGHT} load={options}>
          {({ rows, unavailable }) => {
            const rule = risk.rule[0].toLowerCase() + risk.rule.slice(1);
            return (
              <StatCard
                icon="Stack2Bulk"
                title="Options"
                info={INFO.count}
                value={rows.length ? formatUsd(rows.reduce((sum, row) => sum + (row.kind === "vault" ? 0 : (row.sizeUsd ?? 0)), 0)) : undefined}
                unit={`in ${rows.length} ${rows.length === 1 ? "option" : "options"}`}
                tag={unavailable.length ? { label: `${unavailable.join(", ")} unavailable`, tone: "warn" } : undefined}
                empty="No options"
                sentence={rows.length ? `Every option shown at the ${risk.label} level: ${rule}.` : `No option passes the ${risk.label} level: ${rule}.`}
              />
            );
          }}
        </LoadBlock>
      </div>
      <Panel icon="ListBulk" title={`${exposure.label} options by yield`} info={INFO.table} tour="earn-table">
        <LoadBlock stage="options" height={tableHeight(8.5)} load={tableData}>
          {({ rows, platformFacts }) =>
            rows.length ? (
              <OpportunityTable rows={rows} platforms={platformFacts} />
            ) : (
              <EmptyState icon="ListBulk">No option matches this risk level</EmptyState>
            )
          }
        </LoadBlock>
      </Panel>
      <Panel icon="BuildingStoreBulk" title="Platforms by TVL" info={INFO.platforms} term="tvl" tour="earn-platforms">
        <LoadBlock stage="platforms" height={tableHeight(8.5)} load={platforms}>
          {(coins) => (
            <PlatformTable
              rows={[...EARN_PLATFORMS]
                .sort((a, b) => (coins[b.coinId]?.tvlUsd ?? 0) - (coins[a.coinId]?.tvlUsd ?? 0))
                .map((platform) => ({ name: platform.name, note: platform.does, token: coins[platform.coinId] ?? null }))}
            />
          )}
        </LoadBlock>
      </Panel>
    </StageProvider>
  );
}

export default function EarnPage({ searchParams }: PageProps<"/earn">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Yield finder" />
          <BlockSkeleton shape={<EarnSentence exposureId={EXPOSURES[0].id} riskId={RISK_LEVELS[1].id} />} />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <Finder searchParams={searchParams} />
    </Suspense>
  );
}
