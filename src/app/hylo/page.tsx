import {
  ChartLineData01Icon,
  Coins01Icon,
  DollarCircleIcon,
  Layers01Icon,
  PiggyBankIcon,
  Shield01Icon,
  StakeIcon,
} from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { HyloLeverageTable } from "@/components/dashboard/HyloLeverageTable";
import { HyloPoolTable, type HyloPoolRow } from "@/components/dashboard/HyloPoolTable";
import type { Info } from "@/components/dashboard/InfoButton";
import { LstRateTable } from "@/components/dashboard/LstRateTable";
import { Notice } from "@/components/dashboard/Notice";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatAmount, formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { FULL_BACKING_RATIO, poolHealth, SELL_RATIO } from "@/lib/hyloPool";
import { getHyloState, type HyloState } from "@/server/hylo/state";
import { getStablecoinHistory } from "@/server/stablecoins";

export const metadata: Metadata = { title: "Hylo" };

/** hyUSD's CoinGecko coin id. */
const HYUSD_COIN_ID = "hylo-usd";

const STAGES: Stage[] = [
  { id: "state", label: "Protocol state", source: "Hylo accounts on Solana, CoinGecko /onchain/.../tokens/multi" },
  { id: "peg", label: "hyUSD price", source: "CoinGecko /coins/hylo-usd/market_chart" },
];

const ESTIMATE =
  "Collateral is valued at CoinGecko's onchain prices, so these are Bagcheck's estimates; Hylo itself uses the Pyth oracle price minus its confidence band, which reads slightly lower.";

const INFO = {
  hyUsd: {
    about:
      "hyUSD is Hylo's dollar token, backed by SOL, BTC, HYPE, ZEC and ONyc pools. Its market price shows whether holders can get a dollar for it right now.",
    method: "Supply is read from the hyUSD mint on Solana. The price is CoinGecko's onchain price from hyUSD's pools.",
  },
  backing: {
    about:
      "Collateral value behind all hyUSD, against the hyUSD issued. Above 100% every hyUSD is backed; the extra belongs to xASSET holders and is the buffer that protects hyUSD.",
    method: `Collateral in every pool ÷ hyUSD supply. hyUSD minted against USDC is counted in the supply but its USDC is not, so this reads slightly low. ${ESTIMATE}`,
  },
  earn: {
    about:
      "The Earn Pool holds hyUSD that earns the pools' yield and absorbs their losses first. A share is worth the hyUSD in the pool divided by the shares, so a loss shows as a lower share value.",
    method: "hyUSD held by the pool and the share supply are read from Solana. The market price is CoinGecko's onchain price of the share token.",
  },
  pools: {
    about: `Each pool holds one kind of collateral and issues hyUSD against it. The collateral ratio is collateral value ÷ hyUSD issued. Below ${formatPercent(SELL_RATIO * 100)} Hylo sells collateral for USDC against the Earn Pool; below ${formatPercent(FULL_BACKING_RATIO * 100)} the pool cannot back its hyUSD and the Earn Pool burns hyUSD to cover it. The drop columns are how far the collateral price can fall before each happens. Drawdown is hyUSD the Earn Pool has already absorbed for that pool.`,
    method: `Collateral amounts, hyUSD issued and the drawdown ledger are read from each pool's account on Solana; the zones come from Hylo's documentation. ${ESTIMATE}`,
  },
  leverage: {
    about:
      "Each pool's xASSET owns what is left after hyUSD is backed, so it moves several times as much as its collateral. Backing per token is what one xASSET would be worth if the pool were wound down now. While Hylo is paused, xASSETs cannot be redeemed for that backing, so the market price can sit far below it.",
    method: `Backing per token = (collateral value − hyUSD issued) ÷ xASSET supply. Leverage = collateral value ÷ (collateral value − hyUSD issued). ${ESTIMATE}`,
  },
  lsts: {
    about:
      "The SOL pool holds LSTs, which Hylo values with its own stored rate in SOL. If that rate drifts from the LST's real rate in its stake pool, Hylo misprices its collateral, and someone can trade against the difference.",
    method: "Hylo's rate is read from its LST record, the stake pool rate is total SOL ÷ LST supply in the stake pool account, and the market rate is CoinGecko's onchain LST price ÷ SOL price.",
  },
  peg: { about: "hyUSD's price over the last 30 days. A stablecoin should stay at $1; a drop means holders are selling at a discount." },
} satisfies Record<string, Info>;

function pausedParts(state: HyloState): string[] {
  return [
    ...state.pools.filter((pool) => pool.paused).map((pool) => `the ${pool.collateralSymbol} pool`),
    ...(state.earnPool.paused ? ["the Earn Pool"] : []),
  ];
}

const healthRows = (state: HyloState): HyloPoolRow[] =>
  state.pools.map((pool) => ({
    pool,
    health: pool.collateralPriceUsd === null ? null : poolHealth({ ...pool, collateralPriceUsd: pool.collateralPriceUsd }),
  }));

export default function HyloPage() {
  const state = getHyloState();
  const peg = getStablecoinHistory(HYUSD_COIN_ID);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Hylo" />
      <StageBar />
      <Suspense fallback={null}>
        <StagePanel stage="state" load={state}>
          {(loaded) => {
            const parts = pausedParts(loaded);
            if (!loaded.protocolPaused && !parts.length) return null;
            return (
              <Notice title={loaded.protocolPaused ? "Hylo is paused" : "Part of Hylo is paused"}>
                {loaded.protocolPaused
                  ? "Hylo's protocol pause is on, so hyUSD and xASSETs cannot be minted or redeemed with Hylo. They can only be sold in market pools, at whatever price buyers pay."
                  : `Paused right now: ${parts.join(", ")}.`}
              </Notice>
            );
          }}
        </StagePanel>
      </Suspense>
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="state" load={state}>
            {(loaded) => (
              <StatCard
                icon={DollarCircleIcon}
                title="hyUSD"
                note="Hylo's dollar token"
                info={INFO.hyUsd}
                badge={
                  loaded.hyUsdPriceUsd === null
                    ? undefined
                    : {
                        label: `${formatPercent((loaded.hyUsdPriceUsd - 1) * 100, true)} from $1`,
                        tone: Math.abs(loaded.hyUsdPriceUsd - 1) < 0.005 ? "good" : "bad",
                      }
                }
                metrics={[
                  { value: loaded.hyUsdPriceUsd === null ? "No price" : formatPrice(loaded.hyUsdPriceUsd), label: "Market price" },
                  { value: formatAmount(loaded.hyUsdSupply), label: "Supply" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="state" load={state}>
            {(loaded) => {
              const rows = healthRows(loaded);
              const priced = rows.every((row) => row.health !== null);
              const collateralUsd = rows.reduce((sum, row) => sum + (row.health?.tvlUsd ?? 0), 0);
              return (
                <StatCard
                  icon={Shield01Icon}
                  title="Backing"
                  note="All pools together"
                  info={INFO.backing}
                  metrics={
                    priced
                      ? [
                          { value: formatPercent((collateralUsd / loaded.hyUsdSupply) * 100), label: "Collateral ratio" },
                          { value: formatUsd(collateralUsd), label: "Collateral" },
                        ]
                      : [{ value: "No price", label: "Collateral ratio" }]
                  }
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="state" load={state}>
            {({ earnPool }) => (
              <StatCard
                icon={PiggyBankIcon}
                title="Earn Pool"
                note={earnPool.paused ? "Withdrawals paused" : `${formatAmount(earnPool.hyUsd)} hyUSD held`}
                info={INFO.earn}
                metrics={[
                  { value: earnPool.shares > 0 ? `${(earnPool.hyUsd / earnPool.shares).toFixed(4)} hyUSD` : "None", label: "Share value" },
                  { value: earnPool.sharePriceUsd === null ? "No price" : formatPrice(earnPool.sharePriceUsd), label: "Share market price" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={Layers01Icon} title="Collateral pools" info={INFO.pools}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 5} />}>
          <StagePanel stage="state" load={state}>
            {(loaded) => <HyloPoolTable rows={healthRows(loaded)} />}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={Coins01Icon} title="Leveraged tokens" info={INFO.leverage}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 5} />}>
          <StagePanel stage="state" load={state}>
            {(loaded) => <HyloLeverageTable rows={healthRows(loaded)} />}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={StakeIcon} title="LST rate check" info={INFO.lsts}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 2} />}>
          <StagePanel stage="state" load={state}>
            {({ lsts }) => (lsts.length ? <LstRateTable lsts={lsts} /> : <EmptyState icon={StakeIcon}>No LSTs in the SOL pool</EmptyState>)}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartLineData01Icon} title="hyUSD price, last 30 days" info={INFO.peg}>
        <Suspense fallback={<BlockSkeleton height={406} />}>
          <StagePanel stage="peg" load={peg}>
            {(points) => {
              if (!points.length) return <EmptyState icon={ChartLineData01Icon}>No price history yet</EmptyState>;
              const prices = points.map((point) => point.priceUsd);
              return (
                <LineChart
                  description="hyUSD price over the last 30 days"
                  points={points.map((point) => ({ time: point.time, value: point.priceUsd }))}
                  ticks={niceTicks(Math.min(...prices), Math.max(...prices)).map((value) => ({ value, label: formatPrice(value) }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}
