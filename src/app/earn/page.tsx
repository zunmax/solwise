import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import { OpportunityTable } from "@/components/dashboard/OpportunityTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerControls } from "@/components/dashboard/PlannerControls";
import { PlatformTable } from "@/components/dashboard/PlatformTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageMarker, StagePanel } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { formatPercent, formatUsd } from "@/lib/format";
import { EXPOSURES, RISK_LEVELS, SAFETY_METHOD } from "@/lib/yieldFinder";
import { section } from "@/server/apiResponse";
import { getCoinDetails } from "@/server/coingecko/coinDetails";
import { getTradingDays } from "@/server/coingecko/history";
import { loadOpportunities, rankingYield, scoreOpportunities, type ScoredOpportunity } from "@/server/earn/opportunities";
import { EARN_PLATFORMS } from "@/server/earn/platforms";

export const metadata: Metadata = { title: "Yield finder" };

const HEADLINE_SIZE_USD = 1_000_000;
const SAFE_LEVEL = RISK_LEVELS.find((level) => level.id === "safe")!;

const STAGES: Stage[] = [
  { id: "rates", label: "Platform rates", source: "Kamino, Jupiter, Save, Project 0, Exponent, Hylo and Solana" },
  { id: "options", label: "Safety scores", source: "CoinGecko onchain tokens" },
  { id: "platforms", label: "Platforms", source: "CoinGecko coin pages" },
];

const INFO = {
  best: {
    about:
      "The highest yield among the options shown that have a safety score, no warning and $1M or more in them. Check what the yield is based on before comparing it.",
  },
  safest: {
    about: "The option with the highest safety score among those shown that also passes the Safe level's rule.",
    method: SAFETY_METHOD,
  },
  count: {
    about:
      "How many options match, and how much money sits in them on Solana. Curated vaults are left out of the total, because their deposits already sit in the lending markets listed.",
    method:
      "Safe: a safety score of 75% or more, $10M or more in it, and money free to leave: a lending market under 95% lent out with $1M or more available. Isolated lending markets, curated vaults, fixed-yield tokens and positions whose price moves are not scored never count as Safe. Balanced: a score of 55% or more, or no score and no warning, and $1M or more in it. Everything: every option, warnings included.",
  },
  table: {
    about:
      "Every way to earn with this exposure on Solana, highest yield first. Each yield is a yearly rate, with compounding except for pool fees, which are a simple rate, and says what it is based on: a 7-day average where the platform publishes one, a current rate, what a token earned over 90 days, a fixed rate to maturity, or a pool's fees before impermanent loss. Exit shows how much can be withdrawn or sold at once. Fees are those the platform publishes: ongoing fees are already taken from the yield, while deposit and withdrawal fees are charged once on the amount moved; fees Solwise cannot read say so. Open an option for its safety breakdown and details.",
    method: SAFETY_METHOD,
  },
  platforms: {
    about: "The platforms behind these options, largest first, with the market value of their own token. A bigger platform has more at stake, but size is not proof of safety.",
    method: "Total value locked, and the market cap of the platform's token divided by it.",
  },
} satisfies Record<string, Info>;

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

  /** The highest-yield card skips unscored, warned and thin options, which the table still lists. */
  const highest = (rows: ScoredOpportunity[]) =>
    rows.find((row) => rankingYield(row) !== null && row.safety.score !== null && !row.safety.cap && (row.sizeUsd ?? 0) >= HEADLINE_SIZE_USD);
  const safest = (rows: ScoredOpportunity[]) =>
    rows.filter(SAFE_LEVEL.includes).sort((a, b) => b.safety.score! - a.safety.score! || (rankingYield(b) ?? 0) - (rankingYield(a) ?? 0))[0];

  return (
    <StageProvider key={`${exposure.id}:${risk.id}`} stages={STAGES}>
      <PageHeader title="Yield finder">
        <StageTrace />
      </PageHeader>
      <div className={grid.toolbar}>
        <PlannerControls path="/earn" param="exposure" label="Exposure" choices={EXPOSURES} selected={exposure.id} keep={{ risk: risk.id }} />
        <PlannerControls path="/earn" param="risk" label="Risk level" choices={RISK_LEVELS} selected={risk.id} keep={{ exposure: exposure.id }} />
      </div>
      <Suspense fallback={null}>
        <StageMarker stage="rates" load={sourced} />
      </Suspense>
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="options" load={options}>
            {({ rows }) => {
              const best = highest(rows);
              return (
                <StatCard
                  icon="CrownBulk"
                  title="Highest yield"
                  note={best ? `${best.name}, ${best.platform}` : "No scored option of $1M or more"}
                  info={INFO.best}
                  badge={best ? { label: `Safety ${best.safety.score}%`, tone: best.safety.band.tone } : undefined}
                  metrics={best ? [{ value: formatPercent(rankingYield(best)!), label: "Yield" }] : []}
                  meter={best ? { share: best.safety.score! / 100, label: "Safety score out of 100" } : undefined}
                  empty="No option to show"
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="options" load={options}>
            {({ rows }) => {
              const top = safest(rows);
              return (
                <StatCard
                  icon="ShieldBulk"
                  title="Safest"
                  note={top ? `${top.name}, ${top.platform}` : "No option here passes the Safe rule"}
                  info={INFO.safest}
                  metrics={
                    top
                      ? [
                          { value: `${top.safety.score}%`, label: "Safety" },
                          { value: rankingYield(top) === null ? "No figure" : formatPercent(rankingYield(top)!), label: "Yield" },
                        ]
                      : []
                  }
                  meter={top ? { share: top.safety.score! / 100, label: "Safety score out of 100" } : undefined}
                  empty="No option to show"
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="options" load={options}>
            {({ rows, unavailable }) => (
              <StatCard
                icon="Stack2Bulk"
                title="Options"
                note={risk.rule}
                info={INFO.count}
                badge={unavailable.length ? { label: `${unavailable.join(", ")} unavailable`, tone: "warn" } : undefined}
                metrics={[
                  { value: String(rows.length), label: "Options" },
                  {
                    value: formatUsd(rows.reduce((sum, row) => sum + (row.kind === "vault" ? 0 : (row.sizeUsd ?? 0)), 0)),
                    label: "In them",
                  },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon="ListBulk" title={`${exposure.label} options by yield`} info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="options" load={tableData}>
            {({ rows, platformFacts }) =>
              rows.length ? (
                <OpportunityTable rows={rows} platforms={platformFacts} />
              ) : (
                <EmptyState icon="ListBulk">No option matches this risk level</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon="BuildingStoreBulk" title="Platforms by TVL" info={INFO.platforms}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="platforms" load={platforms}>
            {(coins) => (
              <PlatformTable
                rows={[...EARN_PLATFORMS]
                  .sort((a, b) => (coins[b.coinId]?.tvlUsd ?? 0) - (coins[a.coinId]?.tvlUsd ?? 0))
                  .map((platform) => ({ name: platform.name, note: platform.does, token: coins[platform.coinId] ?? null }))}
              />
            )}
          </StagePanel>
        </Suspense>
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
          <BlockSkeleton height={36} />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <Finder searchParams={searchParams} />
    </Suspense>
  );
}
