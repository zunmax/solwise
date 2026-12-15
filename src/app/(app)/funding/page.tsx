import type { Metadata } from "next";
import { Suspense } from "react";
import { RankedBars } from "@/components/charts/RankedBars";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { FactList, type Fact } from "@/components/dashboard/FactList";
import { FundingTable } from "@/components/funding/FundingTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerSentence } from "@/components/dashboard/PlannerSentence";
import { StatCard } from "@/components/dashboard/StatCard";
import { RANKED_BARS_HEIGHT, STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, SentenceSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { LinkSelect } from "@/components/ui/LinkSelect";
import { FUNDING_COINS, FUNDING_PERIOD_HOURS, HOURS_PER_YEAR } from "@/lib/fundingCoins";
import { formatPercent, formatPrice, formatSignedPercent, formatUsd, listWords, priceDigits } from "@/lib/format";
import { median } from "@/lib/median";
import { pickById } from "@/lib/searchParams";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getFundingIntervals } from "@/server/funding/intervals";
import { getOpenInterestTrend, getPerpTickers, type OpenInterestTrend } from "@/server/funding/perps";
import { fundingRows, weightedFundingRate } from "@/server/funding/rates";

export const metadata: Metadata = { title: "Funding & basis" };

const STAGES: Stage[] = [
  { id: "perps", label: "Perpetuals", source: "CoinGecko derivatives" },
  { id: "intervals", label: "Funding intervals", source: "Binance, Bybit, OKX, Gate, Bitget, WhiteBIT" },
  { id: "spot", label: "Spot price", source: "CoinGecko prices" },
  { id: "trend", label: "Open interest trend", source: "CoinGecko derivatives underlyings" },
];
/** An open interest change smaller than this, either way, reads as bets holding steady. */
const STEADY_PERCENT = 1;
const VENUES_CHARTED = 12;
/** A fraction: a perp priced 5% or more from spot covers more than one token, such as 1000BONK, and is left out of the spot comparison. */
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
      "Venues charge every 1, 4 or 8 hours, so each rate is turned into one 8-hour period. The yearly rate assumes it stays the same. Bigger markets count for more in the average, and all count the same when none reports its size.",
  },
  spot: {
    about: "Whether perps trade above or below the coin's spot price right now.",
    method: "The middle perp price across venues, against the average spot price on all exchanges. Contracts that cover 1,000 tokens are left out.",
  },
  table: {
    about:
      "Each market side by side. The bar grows right when longs pay and left when shorts pay. Basis is how far the perp trades from its index price.",
    method:
      "Payment times come from Binance, Bybit, OKX, Gate, Bitget and WhiteBIT; Hyperliquid, dYdX, Phoenix and Pacifica pay every hour. Other venues are left out, because their rates cannot be compared.",
  },
  openInterestChart: {
    about: "Where this coin's open perp positions sit, summed per venue.",
    method: OI_CAVEAT,
  },
  trend: {
    about: "Whether traders are opening new perp bets or closing old ones, read from how open interest and the price moved together.",
    method:
      "Open interest is summed across every venue CoinGecko tracks. More open bets with a rising price usually means new longs; with a falling price, new shorts. Fewer open bets means positions are closing, by choice or by liquidation.",
  },
} satisfies Record<string, Info>;

/** What the day's open interest and price moves together usually mean. */
function positioning({ change24h, priceChange24h }: OpenInterestTrend): Fact {
  const label = "What it suggests";
  if (Math.abs(change24h) < STEADY_PERCENT) {
    return { label, value: "Holding steady", tone: "neutral", sentence: "About as many bets are open as a day ago, so traders are neither piling in nor leaving." };
  }
  if (change24h > 0) {
    return priceChange24h >= 0
      ? { label, value: "New longs", tone: "good", sentence: "More bets are open and the price rose, which usually means traders are betting it keeps rising." }
      : { label, value: "New shorts", tone: "bad", sentence: "More bets are open while the price fell, which usually means traders are betting it falls further." };
  }
  return priceChange24h >= 0
    ? { label, value: "Shorts closing", tone: "good", sentence: "Fewer bets are open while the price rose, which usually means short sellers are buying back, some forced out at a loss." }
    : { label, value: "Longs closing", tone: "bad", sentence: "Fewer bets are open while the price fell, which usually means long holders are selling out, some forced out by liquidation." };
}

function trendFacts(trend: OpenInterestTrend): Fact[] {
  const moved = (change: number) => (change >= 0 ? "grew" : "shrank");
  return [
    {
      label: "Open interest, 24 hours",
      value: formatPercent(trend.change24h, true),
      tone: "neutral",
      sentence: `Open bets ${moved(trend.change24h)} by ${formatPercent(Math.abs(trend.change24h))} over the last day.`,
    },
    {
      label: "Open interest, 1 hour",
      value: formatPercent(trend.change1h, true),
      tone: "neutral",
      sentence: `Open bets ${moved(trend.change1h)} by ${formatPercent(Math.abs(trend.change1h))} over the last hour.`,
    },
    {
      label: "Price, 24 hours",
      value: formatPercent(trend.priceChange24h, true),
      tone: "neutral",
      sentence: `The price ${trend.priceChange24h >= 0 ? "rose" : "fell"} ${formatPercent(Math.abs(trend.priceChange24h))} over the same day.`,
    },
    positioning(trend),
  ];
}

/** A funding rate per period, signed, to four decimals. */
const fundingRate = (rate: number) => formatSignedPercent(rate, 4);

/** The coin choice as one sentence; each coin is a link. */
function FundingSentence({ coinId }: { coinId: string }) {
  const coin = pickById(FUNDING_COINS, coinId, FUNDING_COINS[0]);
  return (
    <PlannerSentence>
      Show me how traders are betting on{" "}
      <LinkSelect label="Coin" selected={coin.id} options={FUNDING_COINS.map((entry) => ({ id: entry.id, label: entry.label, href: `/funding?coin=${entry.id}` }))} />{" "}
      with perps.
    </PlannerSentence>
  );
}

async function Monitor({ searchParams }: Pick<PageProps<"/funding">, "searchParams">) {
  const query = await searchParams;
  const coin = pickById(FUNDING_COINS, query.coin, FUNDING_COINS[0]);

  const tickers = getPerpTickers(coin.id);
  const intervals = tickers.then(getFundingIntervals);
  const rows = Promise.all([tickers, intervals]).then(([perps, read]) => ({ perps, rows: fundingRows(perps, read.intervals), unavailable: read.unavailable }));
  const spot = getFreshPrices([coin.id]).then((prices) => prices[coin.id]?.usd ?? null);
  const trend = getOpenInterestTrend(coin.id);

  return (
    <StageProvider key={coin.id} stages={STAGES}>
      <PageHeader title="Funding & basis">
        <StageTrace />
      </PageHeader>
      <FundingSentence coinId={coin.id} />
      <div className={grid.stats}>
        <LoadBlock stage="perps" height={STAT_CARD_HEIGHT} load={tickers}>
          {(perps) => {
            const venues = new Set(perps.map((perp) => perp.exchangeId)).size;
            const openInterest = perps.flatMap((perp) => (perp.openInterestUsd === null ? [] : [perp.openInterestUsd]));
            const volume = perps.flatMap((perp) => (perp.volume24hUsd === null ? [] : [perp.volume24hUsd]));
            const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
            return (
              <StatCard
                icon="Stack2Bulk"
                title="Open interest"
                term="openInterest"
                info={INFO.openInterest}
                value={openInterest.length ? formatUsd(sum(openInterest)) : undefined}
                unit="open"
                tag={perps.length ? { label: `${venues} ${venues === 1 ? "venue" : "venues"}`, tone: "neutral" } : undefined}
                empty={perps.length ? "Not reported" : "No open bets found"}
                sentence={
                  perps.length
                    ? `The value of all open ${coin.label} perp bets${openInterest.length < perps.length ? " on the markets that report it" : ""}.${
                        volume.length ? ` ${formatUsd(sum(volume))} traded in the last 24 hours.` : ""
                      }`
                    : `CoinGecko lists no ${coin.label} perpetual market right now.`
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="intervals" height={STAT_CARD_HEIGHT} load={rows}>
          {({ rows: compared, perps, unavailable }) => {
            const unread = unavailable.length ? ` ${listWords(unavailable)} could not be read.` : "";
            if (!compared.length) {
              return (
                <StatCard
                  icon="CirclePercentageBulk"
                  title={`Funding per ${FUNDING_PERIOD_HOURS}h`}
                  term="funding"
                  info={INFO.funding}
                  empty={unavailable.length ? "Not known" : "No rates compared"}
                  sentence={
                    unavailable.length
                      ? `No market read has a confirmed funding interval, so no rates can be compared.${unread}`
                      : `None of the ${perps.length} markets has a confirmed funding interval, so no rates can be compared.`
                  }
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
                info={INFO.funding}
                value={fundingRate(average)}
                tag={{ label: `${formatPercent((average * HOURS_PER_YEAR) / FUNDING_PERIOD_HOURS, true)} a year`, tone: average >= 0 ? "good" : "bad" }}
                sentence={`${average >= 0 ? "Longs pay shorts" : "Shorts pay longs"} on average. Rates run from ${fundingRate(Math.min(...rates))} to ${fundingRate(Math.max(...rates))} across ${compared.length} of ${perps.length} ${perps.length === 1 ? "market" : "markets"}.${unread}`}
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
                info={INFO.spot}
                value={premium === null ? undefined : formatSignedPercent(premium, 3)}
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
      <Panel icon="CirclePercentageBulk" title={`${coin.label} funding by venue`} info={INFO.table}>
        <LoadBlock waitsFor="intervals" height={tableHeight(8.5)} load={rows}>
          {({ rows: compared, unavailable }) =>
            compared.length ? (
              <FundingTable rows={compared} periodHours={FUNDING_PERIOD_HOURS} />
            ) : unavailable.length ? (
              <EmptyState icon="AlertTriangleBulk">{listWords(unavailable)} could not be read, so no venue has a confirmed funding interval</EmptyState>
            ) : (
              <EmptyState icon="CirclePercentageBulk">No venue with a confirmed funding interval</EmptyState>
            )
          }
        </LoadBlock>
      </Panel>
      <div className={grid.pair}>
        <Panel icon="ListBulk" title="Open interest by venue" info={INFO.openInterestChart}>
          <LoadBlock waitsFor="perps" height={RANKED_BARS_HEIGHT} fit="fill" load={tickers}>
            {(perps) => {
              const byVenue = new Map<string, number>();
              for (const perp of perps) {
                if (perp.openInterestUsd !== null) byVenue.set(perp.venue, (byVenue.get(perp.venue) ?? 0) + perp.openInterestUsd);
              }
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
        <Panel icon="TrendingUpBulk" title="Bets opening and closing" info={INFO.trend}>
          <LoadBlock stage="trend" height={RANKED_BARS_HEIGHT} fit="fill" load={trend}>
            {(found) =>
              found ? <FactList facts={trendFacts(found)} /> : <EmptyState icon="TrendingUpBulk">No open interest trend for {coin.label} right now</EmptyState>
            }
          </LoadBlock>
        </Panel>
      </div>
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
