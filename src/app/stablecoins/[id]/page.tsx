import {
  ChartLineData01Icon,
  DollarCircleIcon,
  Exchange01Icon,
  GridViewIcon,
  Money03Icon,
} from "@hugeicons/core-free-icons";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { PowersMatrix } from "@/components/dashboard/IssuerPowers";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPrice, formatUsd, shortAddress } from "@/lib/format";
import { getFreshPrices } from "@/server/coingecko/prices";
import { findStablecoin, getPowersByChain, getStablecoinHistory, getVenueSummary } from "@/server/stablecoins";

const STAGES: Stage[] = [
  { id: "history", label: "Price history", source: "CoinGecko /coins/{id}/market_chart" },
  { id: "venues", label: "Venues", source: "CoinGecko /coins/{id}/tickers" },
  { id: "powers", label: "Issuer powers", source: "Solana and EVM contracts, read onchain" },
];

async function StablecoinDetail({ params }: Pick<PageProps<"/stablecoins/[id]">, "params">) {
  const { id } = await params;
  const coin = await findStablecoin(id);
  if (!coin) notFound();

  const history = getStablecoinHistory(coin.id);
  const priceNow = getFreshPrices([coin.id]).then((prices) => prices[coin.id]?.usd ?? null);
  const venues = getVenueSummary(coin.id);
  const powersByChain = getPowersByChain(coin);

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title={coin.name} />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="history" load={Promise.all([history, priceNow])}>
            {([points, price]) => {
              const prices = points.map((point) => point.priceUsd);
              return (
                <StatCard
                  icon={DollarCircleIcon}
                  title="Price"
                  note="30-day high"
                  badge={prices.length ? { label: formatPrice(Math.max(...prices)), tone: "brand" } : undefined}
                  metrics={[
                    { value: price === null ? "No fresh price" : formatPrice(price), label: "Now" },
                    { value: prices.length ? formatPrice(Math.min(...prices)) : "None", label: "30-day low" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="venues" load={venues}>
            {(summary) => (
              <StatCard
                icon={Exchange01Icon}
                title="Venue prices"
                note="Dollar-quoted markets"
                badge={{ label: `${summary.venues?.count ?? 0} venues`, tone: "neutral" }}
                metrics={
                  summary.venues
                    ? [
                        { value: formatPrice(summary.venues.lowUsd), label: "Lowest" },
                        { value: formatPrice(summary.venues.highUsd), label: "Highest" },
                      ]
                    : [{ value: "None", label: "Usable markets" }]
                }
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="venues" load={venues}>
            {(summary) => (
              <StatCard
                icon={Money03Icon}
                title="Sell depth"
                note="Sellable before a 2% drop"
                metrics={[
                  { value: formatUsd(summary.sellDepthUsd), label: "All venues" },
                  { value: coin.marketCapUsd === null ? "Unknown" : formatUsd(coin.marketCapUsd), label: "Market cap" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={ChartLineData01Icon} title="Price, last 30 days" source="CoinGecko /coins/{id}/market_chart">
        <Suspense fallback={<BlockSkeleton height={406} />}>
          <StagePanel stage="history" load={history}>
            {(points) => {
              if (!points.length) return <EmptyState icon={ChartLineData01Icon}>No price history yet</EmptyState>;
              const prices = points.map((point) => point.priceUsd);
              return (
                <LineChart
                  description={`${coin.name} price over the last 30 days`}
                  points={points.map((point) => ({ time: point.time, value: point.priceUsd }))}
                  ticks={niceTicks(Math.min(...prices), Math.max(...prices)).map((value) => ({ value, label: formatPrice(value) }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={GridViewIcon} title="Issuer powers by chain" source="Token contracts and mint accounts, read onchain">
        <Suspense fallback={<BlockSkeleton height={44 + 60 * 8.5} />}>
          <StagePanel stage="powers" load={powersByChain}>
            {(entries) =>
              entries.length ? (
                <PowersMatrix
                  firstColumn="Chain"
                  rows={entries.map((entry) => ({
                    key: entry.chain,
                    name: entry.chain,
                    detail: shortAddress(entry.address),
                    powers: entry.powers,
                  }))}
                />
              ) : (
                <EmptyState icon={GridViewIcon}>No contract addresses listed</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}

export default function StablecoinPage({ params }: PageProps<"/stablecoins/[id]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Stablecoin" />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </>
      }
    >
      <StablecoinDetail params={params} />
    </Suspense>
  );
}
