import { Building03Icon, ChartColumnIcon, CrownIcon, DropletIcon, Layers01Icon, PercentCircleIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerControls } from "@/components/dashboard/PlannerControls";
import { PlatformTable } from "@/components/dashboard/PlatformTable";
import { PoolYieldTable } from "@/components/dashboard/PoolYieldTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatUsd } from "@/lib/format";
import { median } from "@/lib/median";
import { getStablecoins } from "@/server/coingecko/listings";
import { getCoinDetails as getPlatformTokens } from "@/server/coingecko/coinDetails";
import { getPoolFees } from "@/server/lp/poolFees";
import {
  getAverageVolumes,
  getTopPools,
  MAX_DAILY_TURNOVER,
  rankPools,
  VOLUME_DAYS,
  type PoolCandidate,
} from "@/server/lp/poolYields";

export const metadata: Metadata = { title: "Pool yields" };

const STAGES: Stage[] = [
  { id: "pools", label: "Busiest pools", source: "CoinGecko /onchain/pools/megafilter" },
  { id: "yields", label: "Fees and weekly volume", source: "pool accounts onchain and CoinGecko /onchain/.../pools/{pool}/ohlcv/day" },
];

const POOL_GROUPS = [
  { id: "all", label: "All pools" },
  { id: "sol", label: "With SOL" },
  { id: "stable", label: "Stablecoin pairs" },
] as const;

const DEX_PLATFORMS = [
  { name: "Raydium", coinId: "raydium" },
  { name: "Orca", coinId: "orca" },
  { name: "Meteora", coinId: "meteora" },
];

const ESTIMATE = "These are Bagcheck's own estimates from past data, not financial advice.";
const APR_METHOD = `Fee APR = average daily volume over the last ${VOLUME_DAYS} days × the pool's fee × the share kept by liquidity providers × 365 ÷ the reserve. Fees are read from each pool's account on Solana. Meteora DLMM pools show their base fee, so their APR is at least the figure shown. It is the average for all liquidity in the pool: a concentrated position earns more while in range and nothing outside it, and impermanent loss is not taken off. ${ESTIMATE}`;

const INFO = {
  top: { about: "The pool that paid the most in fees for the money in it over the last week.", method: APR_METHOD },
  compared: {
    about: "How many of the busiest Orca, Raydium and Meteora pools on Solana are compared, and the money in them.",
    method: `Pools come from CoinGecko, sorted by 24-hour volume, with at least $250k in reserves and $100k of daily volume, and both tokens listed on CoinGecko. Pools that trade more than ${MAX_DAILY_TURNOVER} times their reserve a day are left out as likely wash trading.`,
  },
  typical: { about: "The middle fee APR of the pools in this view, a fair guide to what providing liquidity pays now.", method: APR_METHOD },
  table: {
    about:
      "Pools ranked by fee APR. Daily turnover is volume ÷ reserve: a high turnover pays more fees, but often comes with a volatile pair and more impermanent loss. Use the LP planner to test a position with impermanent loss included.",
    method: APR_METHOD,
  },
  chart: { about: "The ten pools with the highest fee APR in this view.", method: APR_METHOD },
  platforms: {
    about: "How much money each DEX holds and how the market values its token.",
    method: "Total value locked, market cap and the 24-hour change of the DEX's token, from CoinGecko.",
  },
} satisfies Record<string, Info>;

/** Keeps pools with wrapped SOL on one side, or with stablecoins on both, by CoinGecko coin id. */
async function inGroup(pools: PoolCandidate[], group: (typeof POOL_GROUPS)[number]["id"]): Promise<PoolCandidate[]> {
  if (group === "sol") return pools.filter((pool) => pool.baseCoinId === "wrapped-solana" || pool.quoteCoinId === "wrapped-solana");
  if (group === "stable") {
    const stable = new Set((await getStablecoins()).map((coin) => coin.id));
    return pools.filter((pool) => stable.has(pool.baseCoinId) && stable.has(pool.quoteCoinId));
  }
  return pools;
}

async function PoolYields({ searchParams }: Pick<PageProps<"/pools">, "searchParams">) {
  const query = await searchParams;
  const group = POOL_GROUPS.find((entry) => entry.id === query.group) ?? POOL_GROUPS[0];
  const pools = getTopPools().then((all) => inGroup(all, group.id));
  const fees = pools.then((list) => getPoolFees(list.map((pool) => pool.address)));
  const volumes = pools.then(getAverageVolumes);
  const ranking = Promise.all([pools, fees, volumes]).then(([list, feeByPool, volumeByPool]) => rankPools(list, feeByPool, volumeByPool));
  const platforms = getPlatformTokens(DEX_PLATFORMS.map((platform) => platform.coinId));

  return (
    <StageProvider stages={STAGES}>
      <PlannerControls path="/pools" param="group" choices={POOL_GROUPS} selected={group.id} keep={{}} />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="yields" load={ranking}>
            {({ ranked }) => {
              const top = ranked[0];
              return (
                <StatCard
                  icon={CrownIcon}
                  title="Top fee APR"
                  note={top ? `${top.name}, ${top.fee.kind}` : "Liquidity pools"}
                  info={INFO.top}
                  metrics={
                    top
                      ? [
                          { value: formatPercent(top.feeApr), label: "Fee APR" },
                          { value: formatUsd(top.reserveUsd), label: "Reserve" },
                        ]
                      : []
                  }
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="pools" load={pools}>
            {(list) => (
              <StatCard
                icon={Layers01Icon}
                title="Pools compared"
                note="Orca, Raydium and Meteora"
                info={INFO.compared}
                metrics={[
                  { value: String(list.length), label: "Pools" },
                  { value: formatUsd(list.reduce((sum, pool) => sum + pool.reserveUsd, 0)), label: "Reserves" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="yields" load={ranking}>
            {({ ranked, washTraded, unmeasured }) => {
              const typical = median(ranked.map((pool) => pool.feeApr));
              const leftOut = washTraded + unmeasured;
              return (
                <StatCard
                  icon={PercentCircleIcon}
                  title="Typical fee APR"
                  note={`${ranked.length} pools ranked`}
                  info={INFO.typical}
                  badge={leftOut ? { label: `${leftOut} left out`, tone: "neutral" } : undefined}
                  metrics={
                    typical === null
                      ? []
                      : [
                          { value: formatPercent(typical), label: "Median" },
                          { value: formatPercent(ranked[ranked.length - 1].feeApr), label: "Lowest" },
                        ]
                  }
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={DropletIcon} title={`${group.label} by fee APR`} info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="yields" load={ranking}>
            {({ ranked }) =>
              ranked.length ? <PoolYieldTable pools={ranked} /> : <EmptyState icon={DropletIcon}>No pools in this view right now</EmptyState>
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartColumnIcon} title="Top 10 by fee APR" info={INFO.chart}>
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel stage="yields" load={ranking}>
            {({ ranked }) => {
              const top = ranked.slice(0, 10);
              if (!top.length) return <EmptyState icon={ChartColumnIcon}>No pools in this view right now</EmptyState>;
              return (
                <BarChart
                  description={`Fee APR of the top ${top.length} pools`}
                  ticks={niceTicks(0, top[0].feeApr).map((value) => ({ value, label: formatPercent(value) }))}
                  bars={top.map((pool) => ({
                    id: pool.address,
                    /** The DEX tells apart pools of one pair, such as ZEC/SOL on Orca and on Raydium. */
                    label: `${pool.name.replaceAll(" ", "")} ${pool.fee.kind.split(" ")[0]}`,
                    value: pool.feeApr,
                    tooltip: {
                      title: formatPercent(pool.feeApr),
                      lines: [`${pool.name}, ${pool.fee.kind}`, `Reserve ${formatUsd(pool.reserveUsd)}`],
                    },
                  }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={Building03Icon} title="DEX platforms" info={INFO.platforms}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 3} />}>
          <StagePanel load={platforms}>
            {(tokens) => (
              <PlatformTable rows={DEX_PLATFORMS.map((platform) => ({ name: platform.name, token: tokens[platform.coinId] ?? null }))} />
            )}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}

export default function PoolsPage({ searchParams }: PageProps<"/pools">) {
  return (
    <>
      <PageHeader title="Pool yields" />
      <Suspense
        fallback={
          <>
            <BlockSkeleton height={56} />
            <StatsSkeleton />
            <BlockSkeleton height={480} />
          </>
        }
      >
        <PoolYields searchParams={searchParams} />
      </Suspense>
    </>
  );
}
