import { ChartColumnIcon, ChartLineData01Icon, DropletIcon, Layers01Icon, Money03Icon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { LineChart } from "@/components/charts/LineChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LpTable, type LpRow } from "@/components/dashboard/LpTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerControls } from "@/components/dashboard/PlannerControls";
import { StatCard } from "@/components/dashboard/StatCard";
import { LoadingBar } from "@/components/loading/LoadingBar";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatRatio, formatUsd } from "@/lib/format";
import { DEFAULT_DEPOSIT_USD, DEFAULT_RANGE_PERCENT, LP_PAIRS } from "@/lib/lpPairs";
import { planPosition } from "@/lib/lpPlan";
import { getPairHistory, getPairPools, type PairHistory } from "@/server/lp/planner";
import { getPoolFees, type PoolFee } from "@/server/lp/poolFees";
import type { Pool } from "@/server/lp/pools";

export const metadata: Metadata = { title: "LP planner" };

const STAGES: Stage[] = [
  { id: "pools", label: "Pools", source: "CoinGecko /onchain/search/pools" },
  { id: "fees", label: "Fee rates", source: "pool accounts, read onchain" },
  { id: "history", label: "Volume and price", source: "CoinGecko /onchain/.../pools/{pool}/ohlcv/day" },
];
const ESTIMATE = "These are Solwise's own estimates from past data, not financial advice.";

const INFO = {
  pools: {
    about: "How many pools hold exactly these two tokens on Orca, Raydium and Meteora, and how much money sits in them.",
    method: "Pools are matched on the two token mint addresses, never on names, so copycat pools are left out. Pools under $50k are skipped.",
  },
  fees: {
    about: "The swap fee each pool charges, from the cheapest to the dearest pool of this pair.",
    method:
      "Each pool's fee is read from its own account on Solana. Meteora DLMM shows its base fee; a variable fee is added on top when prices move fast.",
  },
  price: {
    about: "How the first token's price moved against the second over the last 30 days, using the busiest pool. Price moves cause impermanent loss.",
  },
  table: {
    about:
      "What a deposit made 30 days ago would have earned in each pool. Fees earned minus impermanent loss gives the net result.",
    method: `Fees = deposit × the pool's 30-day fees to liquidity providers ÷ the pool's reserve. Concentrated pools (Orca Whirlpool, Raydium CLMM, Meteora DLMM) earn only on days the price closes inside your range, at the pool's average rate. That assumes your range is about as wide as a typical position in the pool: a narrower range earns more while in range and loses more once the price leaves it. Impermanent loss compares the position with simply holding both tokens. ${ESTIMATE}`,
  },
  feesChart: {
    about: "The fees each pool would have paid on your deposit over the last 30 days, before impermanent loss.",
    method: ESTIMATE,
  },
} satisfies Record<string, Info>;

/** Reads a number from the URL, falling back to `fallback` when it is missing or outside [min, max]. */
function readNumber(value: string | string[] | undefined, fallback: number, min: number, max: number): number {
  const number = Number(value);
  return typeof value === "string" && Number.isFinite(number) && number >= min && number <= max ? number : fallback;
}

function buildRows(pools: Pool[], fees: Record<string, PoolFee>, history: PairHistory, depositUsd: number, rangePercent: number): LpRow[] {
  const closes = history.prices.map((point) => point.price);
  return pools.map((pool) => {
    const fee = fees[pool.address] ?? null;
    const outcome = planPosition(
      {
        address: pool.address,
        shape: fee?.shape ?? null,
        feeRate: fee?.feeRate ?? null,
        lpShare: fee?.lpShare ?? null,
        reserveUsd: pool.reserveUsd,
        dailyVolumesUsd: history.dailyVolumesUsd[pool.address] ?? [],
      },
      closes,
      depositUsd,
      rangePercent,
    );
    return {
      ...outcome,
      address: pool.address,
      name: pool.name,
      kind: fee?.kind ?? `${pool.dexId}, type unknown`,
      feeRate: fee?.feeRate ?? null,
      lpShare: fee?.lpShare ?? null,
      reserveUsd: pool.reserveUsd,
      windowDays: closes.length,
    };
  });
}

async function Planner({ searchParams }: Pick<PageProps<"/lp">, "searchParams">) {
  const query = await searchParams;
  const pair = LP_PAIRS.find((entry) => entry.id === query.pair) ?? LP_PAIRS[0];
  const depositUsd = readNumber(query.deposit, DEFAULT_DEPOSIT_USD, 100, 10_000_000);
  const rangePercent = readNumber(query.range, DEFAULT_RANGE_PERCENT, 1, 90);
  const [baseSymbol, quoteSymbol] = pair.label.split(" / ");

  const pairPools = getPairPools(pair);
  const fees = pairPools.then(({ pools }) => getPoolFees(pools.map((pool) => pool.address)));
  const history = pairPools.then(getPairHistory);
  const rows = Promise.all([pairPools, fees, history]).then(([{ pools }, feeByPool, pairHistory]) =>
    pairHistory.prices.length ? buildRows(pools, feeByPool, pairHistory, depositUsd, rangePercent) : [],
  );

  return (
    <StageProvider stages={STAGES}>
      <PlannerControls
        path="/lp"
        param="pair"
        choices={LP_PAIRS}
        selected={pair.id}
        keep={{ deposit: String(depositUsd), range: String(rangePercent) }}
        fields={[
          { name: "deposit", label: "Deposit", value: depositUsd, min: 100, max: 10_000_000, step: 100, suffix: "USD" },
          { name: "range", label: "Concentrated range", value: rangePercent, min: 1, max: 90, step: 1, suffix: "± %" },
        ]}
      />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="pools" load={pairPools}>
            {({ pools }) => (
              <StatCard
                icon={Layers01Icon}
                title="Pools compared"
                note="Orca, Raydium and Meteora"
                info={INFO.pools}
                metrics={[
                  { value: String(pools.length), label: "Pools" },
                  { value: formatUsd(pools.reduce((sum, pool) => sum + pool.reserveUsd, 0)), label: "Reserves" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="fees" load={Promise.all([pairPools, fees])}>
            {([{ pools }, feeByPool]) => {
              const rates = pools.flatMap((pool) => (feeByPool[pool.address] ? [feeByPool[pool.address].feeRate * 100] : []));
              return (
                <StatCard
                  icon={Money03Icon}
                  title="Fee tiers"
                  note="Read from each pool account"
                  info={INFO.fees}
                  badge={{ label: `${rates.length} of ${pools.length} known`, tone: rates.length === pools.length ? "good" : "neutral" }}
                  metrics={
                    rates.length
                      ? [
                          { value: formatPercent(Math.min(...rates)), label: "Lowest" },
                          { value: formatPercent(Math.max(...rates)), label: "Highest" },
                        ]
                      : [{ value: "None", label: "Known" }]
                  }
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="history" load={history}>
            {({ prices }) => {
              if (prices.length < 2) {
                return (
                  <StatCard icon={ChartLineData01Icon} title="Price move" note={`${baseSymbol} in ${quoteSymbol}`} info={INFO.price} metrics={[]} />
                );
              }
              const change = (prices[prices.length - 1].price / prices[0].price - 1) * 100;
              return (
                <StatCard
                  icon={ChartLineData01Icon}
                  title="Price move"
                  note={`${baseSymbol} in ${quoteSymbol}, ${prices.length} days`}
                  info={INFO.price}
                  badge={{ label: formatPercent(change, true), tone: Math.abs(change) < 5 ? "good" : "warn" }}
                  metrics={[
                    { value: formatRatio(prices[0].price, quoteSymbol), label: "Then" },
                    { value: formatRatio(prices[prices.length - 1].price, quoteSymbol), label: "Now" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={DropletIcon} title={`${pair.label} pools`} info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 6} />}>
          <StagePanel load={rows}>
            {(planned) =>
              planned.length ? <LpTable rows={planned} /> : <EmptyState icon={DropletIcon}>No pools with $50k or more in reserves</EmptyState>
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <div className={grid.pair}>
        <Panel icon={ChartColumnIcon} title="Fees earned by pool" info={INFO.feesChart}>
          <Suspense fallback={<BlockSkeleton height={360} />}>
            <StagePanel load={rows}>
              {(planned) => {
                const earning = planned.filter((row) => (row.feesUsd ?? 0) > 0);
                if (!earning.length) return <EmptyState icon={ChartColumnIcon}>No fee estimates yet</EmptyState>;
                return (
                  <BarChart
                    description={`Estimated fees for a ${formatUsd(depositUsd)} deposit in each pool`}
                    ticks={niceTicks(0, Math.max(...earning.map((row) => row.feesUsd!))).map((value) => ({ value, label: formatUsd(value) }))}
                    bars={earning.map((row) => ({
                      id: row.address,
                      /** The reserve tells apart pools of one DEX with the same fee, and matches the table's Reserve column. */
                      label: `${row.kind.split(" ")[0]} ${formatUsd(row.reserveUsd)}`,
                      value: row.feesUsd!,
                      tooltip: {
                        title: formatUsd(row.feesUsd!),
                        lines: [
                          `${row.kind}, ${formatPercent(row.feeRate! * 100)} fee`,
                          `Reserve ${formatUsd(row.reserveUsd)}`,
                          `Net ${row.netUsd! >= 0 ? "+" : ""}${formatUsd(row.netUsd!)}`,
                        ],
                      },
                    }))}
                  />
                );
              }}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon={ChartLineData01Icon} title={`${baseSymbol} in ${quoteSymbol}`} info={INFO.price}>
          <Suspense fallback={<BlockSkeleton height={406} />}>
            <StagePanel stage="history" load={history}>
              {({ prices }) => {
                if (prices.length < 2) return <EmptyState icon={ChartLineData01Icon}>No price history yet</EmptyState>;
                const values = prices.map((point) => point.price);
                return (
                  <LineChart
                    description={`Price of ${baseSymbol} in ${quoteSymbol} over ${prices.length} days`}
                    unit={quoteSymbol}
                    points={prices.map((point) => ({ time: point.time, value: point.price }))}
                    ticks={niceTicks(Math.min(...values), Math.max(...values)).map((value) => ({ value, label: formatRatio(value, "") }))}
                  />
                );
              }}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
    </StageProvider>
  );
}

export default function LpPage({ searchParams }: PageProps<"/lp">) {
  return (
    <>
      <PageHeader title="LP planner" />
      <Suspense
        fallback={
          <>
            <BlockSkeleton height={56} />
            <LoadingBar label={STAGES[0].label} />
            <StatsSkeleton />
            <BlockSkeleton height={480} />
          </>
        }
      >
        <Planner searchParams={searchParams} />
      </Suspense>
    </>
  );
}
