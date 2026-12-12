import { ChartLineData01Icon, Exchange01Icon, Layers01Icon, PercentCircleIcon, PieChartIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import { JlpAssetTable } from "@/components/dashboard/JlpAssetTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatAmount, formatPercent, formatPrice, formatUsd } from "@/lib/format";
import { getDailyPrices } from "@/server/coingecko/history";
import { getSolanaMints } from "@/server/coingecko/listings";
import { getTokenInfo } from "@/server/coingecko/onchainTokens";
import { getJlpPool } from "@/server/perps/jlp";
import { getVenueSummary } from "@/server/stablecoins";

export const metadata: Metadata = { title: "Jupiter JLP" };

/** JLP's CoinGecko coin id. */
const JLP_COIN_ID = "jupiter-perpetuals-liquidity-provider-token";
const HISTORY_DAYS = 90;

const STAGES: Stage[] = [
  { id: "pool", label: "Pool", source: "Jupiter Perps API /v1/jlp-info" },
  { id: "market", label: "Market", source: "CoinGecko /coins/{id}/tickers, /onchain/.../tokens/{mint}/info" },
  { id: "history", label: "Price history", source: "CoinGecko /coins/{id}/market_chart" },
];

const INFO = {
  yield: {
    about:
      "JLP is the pool that Jupiter's perp traders trade against. Holders earn the trading and borrowing fees, win when traders lose and pay when traders win, and hold the basket's price moves on top.",
    method: "Jupiter's own published APR and APY for JLP, from its Perps API.",
  },
  size: {
    about: "The value of everything in the pool, against the cap Jupiter sets. At the cap, new JLP can only be bought from other holders.",
    method: "From Jupiter's Perps API.",
  },
  market: {
    about:
      "How much JLP could be sold on exchanges before its price falls 2%, and how many wallets hold it. JLP can also be swapped back into the pool's assets through Jupiter for a fee, so this depth matters most when that route is slow or costly.",
    method: "The 2% sell depth of every usable market on CoinGecko added together, and CoinGecko's onchain holder count.",
  },
  basket: {
    about:
      "What the pool holds. Weight is each asset's share now, against Jupiter's target. Utilization is how much of the asset is lent to open positions. Short traders' P&L is what JLP holders owe short traders if they closed now: red when traders are up, green when they are down. Jupiter does not publish the long side the same way.",
    method: "From Jupiter's Perps API. An asset more than 2 points from its target weight is marked off target.",
  },
  history: {
    about:
      "JLP's price over the last 90 days. It follows the basket's prices plus fees and traders' results, so a falling market pulls it down even while fees come in.",
    method: "CoinGecko's daily price.",
  },
} satisfies Record<string, Info>;

export default function JlpPage() {
  const pool = getJlpPool();
  const market = Promise.all([
    getVenueSummary(JLP_COIN_ID),
    getSolanaMints([JLP_COIN_ID]).then(async (mints) => (mints[JLP_COIN_ID] ? (await getTokenInfo(mints[JLP_COIN_ID])).holders : null)),
  ]);
  const history = getDailyPrices(JLP_COIN_ID, HISTORY_DAYS);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Jupiter JLP" />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="pool" load={pool}>
            {({ apy, apr }) => (
              <StatCard
                icon={PercentCircleIcon}
                title="Fee yield"
                note="Jupiter's figure"
                info={INFO.yield}
                metrics={[
                  { value: formatPercent(apy), label: "APY" },
                  { value: formatPercent(apr), label: "APR" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="pool" load={pool}>
            {({ aumUsd, aumLimitUsd }) => (
              <StatCard
                icon={Layers01Icon}
                title="Pool size"
                note="Everything in the pool"
                info={INFO.size}
                badge={{ label: `${formatPercent((aumUsd / aumLimitUsd) * 100)} of cap`, tone: aumUsd / aumLimitUsd > 0.95 ? "warn" : "neutral" }}
                metrics={[
                  { value: formatUsd(aumUsd), label: "Value" },
                  { value: formatUsd(aumLimitUsd), label: "Cap" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="market" load={market}>
            {([venues, holders]) => (
              <StatCard
                icon={Exchange01Icon}
                title="Exit liquidity"
                note="All usable markets"
                info={INFO.market}
                metrics={[
                  { value: formatUsd(venues.sellDepthUsd), label: "Sellable before −2%" },
                  { value: holders === null ? "Unknown" : formatAmount(holders), label: "Holders" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={PieChartIcon} title="Basket" info={INFO.basket}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 6} />}>
          <StagePanel stage="pool" load={pool}>
            {({ assets }) => {
              /** An asset with no weight and no target is retired from the basket, though dust may remain. */
              const held = assets.filter((asset) => asset.weight > 0 || asset.targetWeight > 0);
              return held.length ? <JlpAssetTable assets={held} /> : <EmptyState icon={PieChartIcon}>No assets in the pool</EmptyState>;
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartLineData01Icon} title={`JLP price, last ${HISTORY_DAYS} days`} info={INFO.history}>
        <Suspense fallback={<BlockSkeleton height={406} />}>
          <StagePanel stage="history" load={history}>
            {(points) => {
              if (points.length < 2) return <EmptyState icon={ChartLineData01Icon}>No price history yet</EmptyState>;
              const prices = points.map((point) => point.price);
              return (
                <LineChart
                  description={`JLP price over the last ${HISTORY_DAYS} days`}
                  points={points.map((point) => ({ time: point.time, value: point.price }))}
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
