import { ChartColumnIcon, Coins01Icon, DollarCircleIcon, Layers01Icon, StakeIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { YieldTokenTable, type YieldTokenRow } from "@/components/dashboard/YieldTokenTable";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { isReliable, MAX_UNCERTAINTY } from "@/lib/annualYield";
import { niceTicks } from "@/lib/chartScale";
import { formatPercent, formatPrice, formatRatio, formatUsd } from "@/lib/format";
import { median } from "@/lib/median";
import { getLiquidStakingTokens, getStakingYields, STAKING_WINDOW_DAYS } from "@/server/staking/liquidStaking";
import { DOLLAR_WINDOW_DAYS, getDollarYields, getYieldDollars } from "@/server/staking/yieldDollars";

export const metadata: Metadata = { title: "Liquid staking" };

const STAGES: Stage[] = [
  { id: "yields", label: "Staking yields", source: "CoinGecko /coins/markets and /onchain/.../pools/{pool}/ohlcv/day" },
  { id: "dollars", label: "Yield-bearing dollars", source: "CoinGecko /coins/{id}/market_chart" },
];

/** Under this much in Solana pools, a sizeable trade moves the price. */
const THIN_RESERVE_USD = 250_000;
const ESTIMATE = "These are Bagcheck's own estimates from past data, not financial advice.";
const NOISE_NOTE = `The ± figure is the standard error of the fit: how far price noise alone could move the yield. "Too noisy" means it is above ${MAX_UNCERTAINTY} percentage points, so the yield cannot be read. "Price not rising" marks tokens that pay their yield as extra tokens instead, which a price cannot show.`;

const STAKING_METHOD = `Bagcheck fits a line through ${STAKING_WINDOW_DAYS} days of the token's daily price in SOL, read from its SOL pools on CoinGecko, and uses the pool with the steadiest price. That is what holders earned over the period after the issuer's fee. MEV tips make it vary from week to week. Pool prices can be off by about 0.2 percentage points, so tokens closer than that earn about the same. ${NOISE_NOTE} ${ESTIMATE}`;

const INFO = {
  range: {
    about: "The highest and lowest yield liquid staking tokens earned over the last 90 days. The gap shows how much choosing a token matters.",
    method: STAKING_METHOD,
  },
  largest: {
    about: "The liquid staking token with the most SOL behind it. Larger tokens are easier to sell back to SOL without a discount.",
    method: STAKING_METHOD,
  },
  total: {
    about: "The value of all the liquid staking tokens listed here, and their typical yield.",
    method: `Market caps from CoinGecko. The median is the middle yield of the tokens that could be measured. ${ESTIMATE}`,
  },
  table: {
    about:
      "Liquid staking tokens hold staked SOL and rise in value against SOL as staking rewards come in, so you earn by holding them. You can swap them back to SOL in a pool at any time, or redeem them with the issuer.",
    method: STAKING_METHOD,
  },
  chart: { about: "The 90-day yield of each liquid staking token, side by side.", method: STAKING_METHOD },
  dollars: {
    about:
      "Dollar tokens that rise in value from the interest their backing earns. Backing differs from token to token: Treasury bills, loans to companies, trading strategies or insurance, each with its own risk, so check what backs a token before buying it.",
    method: `Bagcheck fits a line through ${DOLLAR_WINDOW_DAYS} days of the token's daily dollar price on CoinGecko. "Solana pools" is the money in the token's pools on Solana; under ${formatUsd(THIN_RESERVE_USD)}, a sizeable trade moves the price. ${NOISE_NOTE} ${ESTIMATE}`,
  },
} satisfies Record<string, Info>;

/** Measured yields first, highest on top; the rest keep CoinGecko's market cap order. */
function byYield(rows: YieldTokenRow[]): YieldTokenRow[] {
  const measured = (row: YieldTokenRow) => (isReliable(row.yield) ? row.yield.apy : -Infinity);
  return [...rows].sort((a, b) => measured(b) - measured(a));
}

export default function StakingPage() {
  const tokens = getLiquidStakingTokens();
  const yields = tokens.then(getStakingYields);
  const stakingRows = Promise.all([tokens, yields]).then(([list, byMint]) =>
    byYield(
      list.map((token) => {
        const measured = byMint[token.mint];
        return {
          token,
          yield: measured?.yield ?? null,
          price: measured ? formatRatio(measured.priceInSol, "SOL") : "None",
          last: { value: token.volume24hUsd === null ? "None" : formatUsd(token.volume24hUsd) },
        };
      }),
    ),
  );
  const dollars = getYieldDollars();
  const dollarRows = dollars.then(async (list) => {
    const byMint = await getDollarYields(list);
    return byYield(
      list.map((token) => {
        const { yield: fitted, solanaReserveUsd } = byMint[token.mint];
        const thin = solanaReserveUsd === null || solanaReserveUsd < THIN_RESERVE_USD;
        return {
          token,
          yield: fitted,
          price: token.priceUsd === null ? "None" : formatPrice(token.priceUsd),
          last: {
            value: solanaReserveUsd === null ? "None" : formatUsd(solanaReserveUsd),
            badge: thin ? { label: "Thin", tone: "warn" as const } : undefined,
          },
        };
      }),
    );
  });

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Liquid staking" />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="yields" load={stakingRows}>
            {(rows) => {
              const yields = rows.flatMap((row) => (isReliable(row.yield) ? [row.yield.apy] : []));
              return (
                <StatCard
                  icon={ChartColumnIcon}
                  title="Yield range"
                  note={`${yields.length} tokens measured`}
                  info={INFO.range}
                  metrics={
                    yields.length
                      ? [
                          { value: formatPercent(Math.max(...yields)), label: "Highest" },
                          { value: formatPercent(Math.min(...yields)), label: "Lowest" },
                        ]
                      : []
                  }
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="yields" load={stakingRows}>
            {(rows) => {
              const largest = [...rows].sort((a, b) => (b.token.marketCapUsd ?? 0) - (a.token.marketCapUsd ?? 0))[0];
              return (
                <StatCard
                  icon={Layers01Icon}
                  title="Largest"
                  note={largest ? largest.token.name : "Liquid staking tokens"}
                  info={INFO.largest}
                  metrics={
                    largest
                      ? [
                          { value: largest.token.marketCapUsd === null ? "None" : formatUsd(largest.token.marketCapUsd), label: "Market cap" },
                          { value: isReliable(largest.yield) ? formatPercent(largest.yield.apy) : "Not measured", label: `${STAKING_WINDOW_DAYS}-day yield` },
                        ]
                      : []
                  }
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="yields" load={stakingRows}>
            {(rows) => {
              const typical = median(rows.flatMap((row) => (isReliable(row.yield) ? [row.yield.apy] : [])));
              return (
                <StatCard
                  icon={StakeIcon}
                  title="Staked in these tokens"
                  note={`${rows.length} tokens`}
                  info={INFO.total}
                  metrics={[
                    { value: formatUsd(rows.reduce((sum, row) => sum + (row.token.marketCapUsd ?? 0), 0)), label: "Market cap" },
                    { value: typical === null ? "None" : formatPercent(typical), label: "Median yield" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={StakeIcon} title="Liquid staking tokens" info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel stage="yields" load={stakingRows}>
            {(rows) =>
              rows.length ? (
                <YieldTokenTable rows={rows} priceColumn="Price" lastColumn="Volume 24h" />
              ) : (
                <EmptyState icon={StakeIcon}>No liquid staking tokens listed right now</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartColumnIcon} title="Yield by token" info={INFO.chart}>
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel stage="yields" load={stakingRows}>
            {(rows) => {
              const measured = rows.filter((row) => isReliable(row.yield));
              if (!measured.length) return <EmptyState icon={ChartColumnIcon}>No yields measured yet</EmptyState>;
              return (
                <BarChart
                  description={`${STAKING_WINDOW_DAYS}-day yield of each liquid staking token`}
                  ticks={niceTicks(0, Math.max(...measured.map((row) => row.yield!.apy))).map((value) => ({ value, label: formatPercent(value) }))}
                  bars={measured.map((row) => ({
                    id: row.token.id,
                    label: row.token.symbol,
                    value: row.yield!.apy,
                    tooltip: { title: formatPercent(row.yield!.apy), lines: [row.token.name, `Price ${row.price}`] },
                  }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={DollarCircleIcon} title="Yield-bearing dollars on Solana" info={INFO.dollars}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 6} />}>
          <StagePanel stage="dollars" load={dollarRows}>
            {(rows) =>
              rows.length ? (
                <YieldTokenTable rows={rows} priceColumn="Price" lastColumn="Solana pools" />
              ) : (
                <EmptyState icon={Coins01Icon}>No yield-bearing dollars on Solana right now</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}
