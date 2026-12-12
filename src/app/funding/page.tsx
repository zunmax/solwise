import { ChartColumnIcon, DollarCircleIcon, Layers01Icon, PercentSquareIcon } from "@hugeicons/core-free-icons";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FundingTable, type FundingRow } from "@/components/dashboard/FundingTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerControls } from "@/components/dashboard/PlannerControls";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { niceTicks } from "@/lib/chartScale";
import { FUNDING_COINS, FUNDING_PERIOD_HOURS, HOURS_PER_YEAR } from "@/lib/fundingCoins";
import { formatPercent, formatPrice, formatUsd, priceDigits } from "@/lib/format";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getFundingIntervals } from "@/server/funding/intervals";
import { getPerpTickers, type PerpTicker } from "@/server/funding/perps";

export const metadata: Metadata = { title: "Funding & basis" };

const STAGES: Stage[] = [
  { id: "perps", label: "Perpetuals", source: "CoinGecko /derivatives" },
  { id: "intervals", label: "Funding intervals", source: "Binance, Bybit, OKX, Gate, Bitget and WhiteBIT public APIs" },
  { id: "spot", label: "Spot price", source: "CoinGecko /simple/price" },
];
const VENUES_CHARTED = 12;
/** Contracts priced this far from spot cover more than one token, such as 1000BONK, and are left out of the spot comparison. */
const SAME_UNIT_TOLERANCE = 0.05;
const OI_CAVEAT = "Bybit, Bitget, MEXC and Hyperliquid open interest comes out at about half of those venues' own figures.";

const INFO = {
  openInterest: {
    about: "The total value of open perpetual positions on this coin across every tracked venue, and how much traded in 24 hours.",
    method: OI_CAVEAT,
  },
  funding: {
    about:
      "Funding is what longs pay shorts (positive) or shorts pay longs (negative) to keep perp prices near spot. This is the average across venues, weighted by each market's open interest.",
    method:
      "Venues charge funding every 1, 4 or 8 hours, and it varies by market. Every rate is converted to one 8-hour period before comparing; the yearly rate assumes it stays the same. These conversions are Bagcheck's own.",
  },
  spot: {
    about: "Whether perps trade above or below the coin's spot price right now.",
    method:
      "The median perp price across compared venues is set against the spot price averaged over all exchanges. Each venue's basis in the table is measured against that venue's own index instead, so the two can differ slightly. Contracts that cover 1,000 tokens are left out.",
  },
  table: {
    about:
      "Every market whose funding interval Bagcheck can confirm, side by side. The bar grows right when longs pay and left when shorts pay. Basis is how far the perp trades above or below its index price.",
    method:
      "Funding intervals come from Binance, Bybit, OKX, Gate, Bitget and WhiteBIT; Hyperliquid and dYdX pay every hour. Markets on other venues are left out because their rates cannot be compared without a confirmed interval.",
  },
  openInterestChart: {
    about: "Where this coin's open perp positions sit, summed per venue.",
    method: OI_CAVEAT,
  },
} satisfies Record<string, Info>;

function fundingRows(tickers: PerpTicker[], intervals: Record<string, number>): FundingRow[] {
  return tickers
    .flatMap((ticker) => {
      const key = `${ticker.exchangeId}:${ticker.symbol}`;
      const hours = intervals[key];
      if (!hours) return [];
      return [
        {
          key,
          venue: ticker.venue,
          symbol: ticker.symbol,
          intervalHours: hours,
          ratePerInterval: ticker.fundingRate,
          ratePerPeriod: (ticker.fundingRate * FUNDING_PERIOD_HOURS) / hours,
          apr: (ticker.fundingRate * HOURS_PER_YEAR) / hours,
          basisPercent: ticker.basisPercent,
          openInterestUsd: ticker.openInterestUsd,
          volume24hUsd: ticker.volume24hUsd,
        },
      ];
    })
    .sort((a, b) => b.openInterestUsd - a.openInterestUsd);
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

async function Monitor({ searchParams }: Pick<PageProps<"/funding">, "searchParams">) {
  const query = await searchParams;
  const coin = FUNDING_COINS.find((entry) => entry.id === query.coin) ?? FUNDING_COINS[0];

  const tickers = getPerpTickers(coin.id);
  const intervals = tickers.then(getFundingIntervals);
  const rows = Promise.all([tickers, intervals]).then(([perps, hours]) => ({ perps, rows: fundingRows(perps, hours) }));
  const spot = getFreshPrices([coin.id]).then((prices) => prices[coin.id]?.usd ?? null);

  return (
    <StageProvider stages={STAGES}>
      <PlannerControls path="/funding" param="coin" choices={FUNDING_COINS} selected={coin.id} keep={{}} />
      <StageBar />
      <div className={grid.stats}>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="perps" load={tickers}>
            {(perps) => (
              <StatCard
                icon={Layers01Icon}
                title="Open interest"
                note="All tracked perpetual markets"
                info={INFO.openInterest}
                badge={{ label: `${new Set(perps.map((perp) => perp.exchangeId)).size} venues`, tone: "neutral" }}
                metrics={[
                  { value: formatUsd(perps.reduce((sum, perp) => sum + perp.openInterestUsd, 0)), label: "Open" },
                  { value: formatUsd(perps.reduce((sum, perp) => sum + perp.volume24hUsd, 0)), label: "24h volume" },
                ]}
              />
            )}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="intervals" load={rows}>
            {({ rows: compared, perps }) => {
              if (!compared.length) {
                return (
                  <StatCard
                    icon={PercentSquareIcon}
                    title={`Funding per ${FUNDING_PERIOD_HOURS}h`}
                    note={`0 of ${perps.length} markets compared`}
                    info={INFO.funding}
                    metrics={[]}
                  />
                );
              }
              const weight = compared.reduce((sum, row) => sum + row.openInterestUsd, 0);
              const average = weight ? compared.reduce((sum, row) => sum + row.ratePerPeriod * row.openInterestUsd, 0) / weight : 0;
              const rates = compared.map((row) => row.ratePerPeriod);
              return (
                <StatCard
                  icon={PercentSquareIcon}
                  title={`Funding per ${FUNDING_PERIOD_HOURS}h`}
                  note={`${compared.length} of ${perps.length} markets compared`}
                  info={INFO.funding}
                  badge={{
                    label: `${formatPercent((average * HOURS_PER_YEAR) / FUNDING_PERIOD_HOURS, true)} a year`,
                    tone: average >= 0 ? "good" : "bad",
                  }}
                  metrics={[
                    { value: `${average >= 0 ? "+" : ""}${average.toFixed(4)}%`, label: "Average" },
                    { value: `${(Math.max(...rates) - Math.min(...rates)).toFixed(4)}%`, label: "Spread" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
        <Suspense fallback={<BlockSkeleton height={176} />}>
          <StagePanel stage="spot" load={Promise.all([spot, rows])}>
            {([spotPrice, { rows: compared, perps }]) => {
              const sameUnit = perps.flatMap((perp) =>
                spotPrice !== null &&
                perp.perpPrice !== null &&
                compared.some((row) => row.key === `${perp.exchangeId}:${perp.symbol}`) &&
                Math.abs(perp.perpPrice / spotPrice - 1) < SAME_UNIT_TOLERANCE
                  ? [perp.perpPrice]
                  : [],
              );
              const perpMedian = median(sameUnit);
              const premium = spotPrice !== null && perpMedian !== null ? (perpMedian / spotPrice - 1) * 100 : null;
              const digits = priceDigits(spotPrice ?? perpMedian ?? 0);
              return (
                <StatCard
                  icon={DollarCircleIcon}
                  title="Perps against spot"
                  note="Median perp price"
                  info={INFO.spot}
                  badge={premium === null ? undefined : { label: `${premium >= 0 ? "+" : ""}${premium.toFixed(3)}%`, tone: "neutral" }}
                  metrics={[
                    { value: spotPrice === null ? "No fresh price" : formatPrice(spotPrice, digits), label: "Spot" },
                    { value: perpMedian === null ? "None" : formatPrice(perpMedian, digits), label: "Perps" },
                  ]}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </div>
      <Panel icon={PercentSquareIcon} title={`${coin.label} funding by venue`} info={INFO.table}>
        <Suspense fallback={<BlockSkeleton height={44 + 64 * 8.5} />}>
          <StagePanel load={rows}>
            {({ rows: compared }) =>
              compared.length ? (
                <FundingTable rows={compared} periodHours={FUNDING_PERIOD_HOURS} />
              ) : (
                <EmptyState icon={PercentSquareIcon}>No venue with a confirmed funding interval</EmptyState>
              )
            }
          </StagePanel>
        </Suspense>
      </Panel>
      <Panel icon={ChartColumnIcon} title="Open interest by venue" info={INFO.openInterestChart}>
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel load={tickers}>
            {(perps) => {
              const byVenue = new Map<string, number>();
              for (const perp of perps) byVenue.set(perp.venue, (byVenue.get(perp.venue) ?? 0) + perp.openInterestUsd);
              const venues = [...byVenue.entries()].sort((a, b) => b[1] - a[1]).slice(0, VENUES_CHARTED);
              if (!venues.length) return <EmptyState icon={ChartColumnIcon}>No open interest reported</EmptyState>;
              return (
                <BarChart
                  description={`${coin.label} perpetual open interest at the ${venues.length} largest venues`}
                  ticks={niceTicks(0, venues[0][1]).map((value) => ({ value, label: formatUsd(value) }))}
                  bars={venues.map(([venue, openInterest]) => ({
                    id: venue,
                    label: venue.split(" ")[0],
                    value: openInterest,
                    tooltip: { title: formatUsd(openInterest), lines: [venue] },
                  }))}
                />
              );
            }}
          </StagePanel>
        </Suspense>
      </Panel>
    </StageProvider>
  );
}

export default function FundingPage({ searchParams }: PageProps<"/funding">) {
  return (
    <>
      <PageHeader title="Funding & basis" />
      <Suspense
        fallback={
          <>
            <BlockSkeleton height={40} />
            <StatsSkeleton />
            <BlockSkeleton height={480} />
          </>
        }
      >
        <Monitor searchParams={searchParams} />
      </Suspense>
    </>
  );
}
