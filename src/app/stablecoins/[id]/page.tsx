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
import { DashboardSkeleton } from "@/components/dashboard/Skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { formatPrice, formatUsd, shortAddress } from "@/lib/format";
import { getStablecoinDetail } from "@/server/stablecoins";

async function StablecoinDetail({ params }: Pick<PageProps<"/stablecoins/[id]">, "params">) {
  const { id } = await params;
  const coin = await getStablecoinDetail(id);
  if (!coin) notFound();

  const prices = coin.history.map((point) => point.priceUsd);
  const low = prices.length ? Math.min(...prices) : null;
  const high = prices.length ? Math.max(...prices) : null;

  return (
    <>
      <PageHeader title="Stablecoins" context={coin.symbol} />
      <div className={grid.stats}>
        <StatCard
          icon={DollarCircleIcon}
          title="Price"
          note="30-day high"
          badge={high === null ? undefined : { label: formatPrice(high), tone: "brand" }}
          metrics={[
            { value: coin.priceUsd === null ? "No fresh price" : formatPrice(coin.priceUsd), label: "Now" },
            { value: low === null ? "None" : formatPrice(low), label: "30-day low" },
          ]}
        />
        <StatCard
          icon={Exchange01Icon}
          title="Venue prices"
          note="Dollar-quoted markets"
          badge={{ label: `${coin.venues?.count ?? 0} venues`, tone: "neutral" }}
          metrics={
            coin.venues
              ? [
                  { value: formatPrice(coin.venues.lowUsd), label: "Lowest" },
                  { value: formatPrice(coin.venues.highUsd), label: "Highest" },
                ]
              : [{ value: "None", label: "Usable markets" }]
          }
        />
        <StatCard
          icon={Money03Icon}
          title="Sell depth"
          note="Sellable before a 2% drop"
          metrics={[
            { value: formatUsd(coin.sellDepthUsd), label: "All venues" },
            { value: coin.marketCapUsd === null ? "Unknown" : formatUsd(coin.marketCapUsd), label: "Market cap" },
          ]}
        />
      </div>
      <Panel icon={ChartLineData01Icon} title="Price, last 30 days">
        {low !== null && high !== null ? (
          <LineChart
            description={`${coin.name} price over the last 30 days`}
            points={coin.history.map((point) => ({ time: point.time, value: point.priceUsd }))}
            ticks={niceTicks(low, high).map((value) => ({ value, label: formatPrice(value) }))}
          />
        ) : (
          <EmptyState icon={ChartLineData01Icon}>No price history yet</EmptyState>
        )}
      </Panel>
      <Panel icon={GridViewIcon} title="Issuer powers by chain">
        {coin.powersByChain.length ? (
          <PowersMatrix
            firstColumn="Chain"
            rows={coin.powersByChain.map((entry) => ({
              key: entry.chain,
              name: entry.chain,
              detail: shortAddress(entry.address),
              powers: entry.powers,
            }))}
          />
        ) : (
          <EmptyState icon={GridViewIcon}>No contract addresses listed</EmptyState>
        )}
      </Panel>
    </>
  );
}

export default function StablecoinPage({ params }: PageProps<"/stablecoins/[id]">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Stablecoins" />
          <DashboardSkeleton stats />
        </>
      }
    >
      <StablecoinDetail params={params} />
    </Suspense>
  );
}
