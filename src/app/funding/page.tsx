import type { Metadata } from "next";
import { Suspense } from "react";
import { RankedBars } from "@/components/charts/RankedBars";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FundingTable } from "@/components/dashboard/FundingTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerSentence } from "@/components/dashboard/PlannerSentence";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { RANKED_BARS_HEIGHT, STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, SentenceSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { LinkSelect } from "@/components/ui/LinkSelect";
import { FUNDING_COINS, FUNDING_PERIOD_HOURS, HOURS_PER_YEAR } from "@/lib/fundingCoins";
import { formatPercent, formatPrice, formatUsd, priceDigits } from "@/lib/format";
import { median } from "@/lib/median";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getFundingIntervals } from "@/server/funding/intervals";
import { getPerpTickers } from "@/server/funding/perps";
import { fundingRows, weightedFundingRate } from "@/server/funding/rows";

export const metadata: Metadata = { title: "Funding & basis" };

const STAGES: Stage[] = [
  { id: "perps", label: "Perpetuals", source: "CoinGecko derivatives" },
  { id: "intervals", label: "Funding intervals", source: "Binance, Bybit, OKX, Gate, Bitget, WhiteBIT" },
  { id: "spot", label: "Spot price", source: "CoinGecko prices" },
];
const VENUES_CHARTED = 12;
/** Contracts priced this far from spot cover more than one token, such as 1000BONK, and are left out of the spot comparison. */
const SAME_UNIT_TOLERANCE = 0.05;
/** A premium this small, either way, reads as perps and spot being almost level. */
const ALMOST_LEVEL_PERCENT = 0.05;
const OI_CAVEAT = "Bybit, Bitget, MEXC and Hyperliquid open interest comes out at about half of those venues' own figures.";

const INFO = {
  openInterest: {
    about: "The value of all open perp positions on this coin across venues, and how much traded in 24 hours.",
    method: OI_CAVEAT,
  },
  funding: {
    about:
      "Funding is a small fee traders pay each other to keep the perp price close to the coin's real price. Positive means longs pay shorts; negative means shorts pay longs.",
    method:
      "Venues charge every 1, 4 or 8 hours, so each rate is turned into one 8-hour period. The yearly rate assumes it stays the same. Bigger markets count for more in the average.",
  },
  spot: {
    about: "Whether perps trade above or below the coin's spot price right now.",
    method: "The middle perp price across venues, against the average spot price on all exchanges. Contracts that cover 1,000 tokens are left out.",
  },
  table: {
    about:
      "Each market side by side. The bar grows right when longs pay and left when shorts pay. Basis is how far the perp trades from its index price.",
    method:
      "Payment times come from Binance, Bybit, OKX, Gate, Bitget and WhiteBIT; Hyperliquid and dYdX pay every hour. Other venues are left out, because their rates cannot be compared.",
  },
  openInterestChart: {
    about: "Where this coin's open perp positions sit, summed per venue.",
    method: OI_CAVEAT,
  },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "funding-coin", title: "Pick a coin", text: "Choose which coin's perps to look at. Perps are bets on a price going up or down without owning the coin." },
  { target: "funding-oi", title: "How much is being bet", text: "Open interest is the value of all perp bets still open. More open interest means more money is betting on this coin." },
  { target: "funding-rate", title: "Who is paying whom", text: "Positive funding means longs pay shorts, so most traders bet on a rise. Negative means shorts pay longs." },
  { target: "funding-spot", title: "Perps against the real price", text: "Whether perps trade above or below the coin's real price right now. Above usually means traders are eager to be long." },
  { target: "funding-table", title: "Every market side by side", text: "Each venue's funding, turned into the same 8-hour period so you can compare them. The bar grows right when longs pay." },
];

/** A funding rate per period, signed, to four decimals. */
const fundingRate = (rate: number) => `${rate > 0 ? "+" : ""}${rate.toFixed(4)}%`;

/** The coin choice as one sentence; each coin is a link. */
function FundingSentence({ coinId }: { coinId: string }) {
  const coin = FUNDING_COINS.find((entry) => entry.id === coinId) ?? FUNDING_COINS[0];
  return (
    <PlannerSentence tour="funding-coin">
      Show me how traders are betting on{" "}
      <LinkSelect label="Coin" selected={coin.id} options={FUNDING_COINS.map((entry) => ({ id: entry.id, label: entry.label, href: `/funding?coin=${entry.id}` }))} />{" "}
      with perps.
    </PlannerSentence>
  );
}

async function Monitor({ searchParams }: Pick<PageProps<"/funding">, "searchParams">) {
  const query = await searchParams;
  const coin = FUNDING_COINS.find((entry) => entry.id === query.coin) ?? FUNDING_COINS[0];

  const tickers = getPerpTickers(coin.id);
  const intervals = tickers.then(getFundingIntervals);
  const rows = Promise.all([tickers, intervals]).then(([perps, hours]) => ({ perps, rows: fundingRows(perps, hours) }));
  const spot = getFreshPrices([coin.id]).then((prices) => prices[coin.id]?.usd ?? null);

  return (
    <StageProvider key={coin.id} stages={STAGES}>
      <PageHeader title="Funding & basis">
        <StageTrace />
      </PageHeader>
      <PageTour id="funding" steps={TOUR} />
      <FundingSentence coinId={coin.id} />
      <div className={grid.stats}>
        <LoadBlock stage="perps" height={STAT_CARD_HEIGHT} load={tickers}>
          {(perps) => {
            const venues = new Set(perps.map((perp) => perp.exchangeId)).size;
            return (
              <StatCard
                icon="Stack2Bulk"
                title="Open interest"
                term="openInterest"
                tour="funding-oi"
                info={INFO.openInterest}
                value={perps.length ? formatUsd(perps.reduce((sum, perp) => sum + perp.openInterestUsd, 0)) : undefined}
                unit="open"
                tag={perps.length ? { label: `${venues} ${venues === 1 ? "venue" : "venues"}`, tone: "neutral" } : undefined}
                empty="No open bets found"
                sentence={
                  perps.length
                    ? `The value of all open ${coin.label} perp bets. ${formatUsd(perps.reduce((sum, perp) => sum + perp.volume24hUsd, 0))} traded in the last 24 hours.`
                    : `CoinGecko lists no ${coin.label} perpetual market right now.`
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="intervals" height={STAT_CARD_HEIGHT} load={rows}>
          {({ rows: compared, perps }) => {
            if (!compared.length) {
              return (
                <StatCard
                  icon="CirclePercentageBulk"
                  title={`Funding per ${FUNDING_PERIOD_HOURS}h`}
                  term="funding"
                  tour="funding-rate"
                  info={INFO.funding}
                  empty="No rates compared"
                  sentence={`None of the ${perps.length} markets has a confirmed funding interval, so no rates can be compared.`}
                />
              );
            }
            const average = weightedFundingRate(compared);
            const rates = compared.map((row) => row.ratePerPeriod);
            return (
              <StatCard
                icon="CirclePercentageBulk"
                title={`Funding per ${FUNDING_PERIOD_HOURS}h`}
                term="funding"
                tour="funding-rate"
                info={INFO.funding}
                value={fundingRate(average)}
                tag={{ label: `${formatPercent((average * HOURS_PER_YEAR) / FUNDING_PERIOD_HOURS, true)} a year`, tone: average >= 0 ? "good" : "bad" }}
                sentence={`${average >= 0 ? "Longs pay shorts" : "Shorts pay longs"} on average. Rates run from ${fundingRate(Math.min(...rates))} to ${fundingRate(Math.max(...rates))} across ${compared.length} of ${perps.length} markets.`}
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="spot" height={STAT_CARD_HEIGHT} load={Promise.all([spot, rows])}>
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
                icon="CurrencyDollarBulk"
                title="Perps against spot"
                term="basis"
                tour="funding-spot"
                info={INFO.spot}
                value={premium === null ? undefined : `${premium >= 0 ? "+" : ""}${premium.toFixed(3)}%`}
                tag={
                  premium === null
                    ? undefined
                    : { label: Math.abs(premium) < ALMOST_LEVEL_PERCENT ? "Almost level" : premium > 0 ? "Above spot" : "Below spot", tone: "neutral" }
                }
                empty={spotPrice === null ? "No fresh price" : "No perp price"}
                sentence={
                  spotPrice === null
                    ? `CoinGecko has no fresh spot price for ${coin.label} right now.`
                    : perpMedian === null
                      ? `No compared perp market prices ${coin.label} in the same units as spot.`
                      : `The middle perp price is ${formatPrice(perpMedian, digits)}, against ${formatPrice(spotPrice, digits)} on spot markets.`
                }
              />
            );
          }}
        </LoadBlock>
      </div>
      <Panel icon="CirclePercentageBulk" title={`${coin.label} funding by venue`} info={INFO.table} tour="funding-table">
        <LoadBlock waitsFor="intervals" height={tableHeight(8.5)} load={rows}>
          {({ rows: compared }) =>
            compared.length ? (
              <FundingTable rows={compared} periodHours={FUNDING_PERIOD_HOURS} />
            ) : (
              <EmptyState icon="CirclePercentageBulk">No venue with a confirmed funding interval</EmptyState>
            )
          }
        </LoadBlock>
      </Panel>
      <Panel icon="ListBulk" title="Open interest by venue" info={INFO.openInterestChart}>
        <LoadBlock waitsFor="perps" height={RANKED_BARS_HEIGHT} load={tickers}>
          {(perps) => {
            const byVenue = new Map<string, number>();
            for (const perp of perps) byVenue.set(perp.venue, (byVenue.get(perp.venue) ?? 0) + perp.openInterestUsd);
            const venues = [...byVenue.entries()].sort((a, b) => b[1] - a[1]).slice(0, VENUES_CHARTED);
            if (!venues.length) return <EmptyState icon="ListBulk">No open interest reported</EmptyState>;
            return (
              <RankedBars
                description={`${coin.label} perpetual open interest at the ${venues.length} largest venues`}
                labelHeading="Venue"
                valueHeading="Open interest"
                rows={venues.map(([venue, openInterest]) => ({ id: venue, label: venue, value: openInterest, display: formatUsd(openInterest) }))}
              />
            );
          }}
        </LoadBlock>
      </Panel>
    </StageProvider>
  );
}

export default function FundingPage({ searchParams }: PageProps<"/funding">) {
  return (
    <Suspense
      fallback={
        <StageProvider stages={STAGES}>
          <PageHeader title="Funding & basis">
            <StageTrace />
          </PageHeader>
          <SentenceSkeleton sentence={<FundingSentence coinId={FUNDING_COINS[0].id} />} />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </StageProvider>
      }
    >
      <Monitor searchParams={searchParams} />
    </Suspense>
  );
}
