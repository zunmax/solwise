import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { RankedBars } from "@/components/charts/RankedBars";
import { CoinList, type CoinRow } from "@/components/dashboard/CoinList";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { NewsList, SectorList } from "@/components/dashboard/MarketLists";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { SinceLastVisit } from "@/components/dashboard/SinceLastVisit";
import { changeTag, StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { BAR_CHART_HEIGHT, BAR_CHART_PHONE_HEIGHT, COIN_LIST_HEIGHT, NEWS_LIST_HEIGHT, RANKED_BARS_HEIGHT, SECTOR_LIST_HEIGHT } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { formatAmount, formatPercent, formatUsd } from "@/lib/format";
import { orNull } from "@/server/apiResponse";
import { getNewDexPools, getTrendingDexPools, type DexPool } from "@/server/coingecko/dexPools";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getSolTreasuries } from "@/server/coingecko/treasuries";
import {
  getFearGreedHistory,
  getGlobalMarket,
  getSectors,
  getSolanaGainersLosers,
  getSolanaNews,
  getTrendingCoins,
} from "@/server/coingecko/market";
import { FEAR_GREED_ABOUT, SENTIMENT, sentimentOf } from "@/components/dashboard/sentiment";

export const metadata: Metadata = { title: "Market mood" };

const STAGES: Stage[] = [
  { id: "global", label: "Market", source: "CoinGecko global" },
  { id: "fear", label: "Fear & Greed", source: "CoinGecko fear and greed" },
  { id: "trending", label: "Trending", source: "CoinGecko trending" },
  { id: "movers", label: "Solana movers", source: "CoinGecko megafilter" },
  { id: "sectors", label: "Sectors", source: "CoinGecko categories" },
  { id: "news", label: "News", source: "CoinGecko news" },
  { id: "dex", label: "DEX pools", source: "CoinGecko onchain pools" },
  { id: "treasuries", label: "Company treasuries", source: "CoinGecko public treasuries" },
];

/** Two lines of the since-your-last-visit line and its padding, three on phones; the line never takes more. */
const SINCE_LAST_VISIT_HEIGHT = 68;
const SINCE_LAST_VISIT_PHONE_HEIGHT = 90;

/** How long ago a pool opened, in hours under two days and in days after. */
function poolAge(ageHours: number): string {
  const hours = Math.max(1, Math.round(ageHours));
  return hours < 48 ? `${hours}h` : `${Math.round(hours / 24)} days`;
}

/** A pool as a coin list row, priced by its base token. */
const poolRow = (pool: DexPool, note: string): CoinRow => ({
  id: pool.address,
  symbol: pool.name,
  name: pool.name,
  imageUrl: pool.imageUrl,
  priceUsd: pool.priceUsd,
  change24h: pool.change24h,
  note,
  href: `/token?mint=${pool.baseMint}`,
});

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const MIN_VOLUME_METHOD = "Only coins that traded at least $50k in 24 hours are listed, so tiny illiquid coins do not crowd the list.";
const MIN_SECTOR_METHOD = "Sectors worth less than $100M are left out, because tiny sectors swing by thousands of percent.";

const INFO = {
  marketCap: { about: "The value of every tracked coin added together, how it changed over 24 hours, and how much traded." },
  fearGreed: { about: FEAR_GREED_ABOUT },
  dominance: {
    about: "How much of the whole crypto market's value sits in Bitcoin and in Ether. A rising Bitcoin share often means money is leaving smaller coins.",
  },
  fearGreedHistory: { about: `${FEAR_GREED_ABOUT} Each bar is one day; the latest day is usually yesterday.` },
  trending: { about: "The coins people searched for most in the last 24 hours. Trending is attention, not a price signal." },
  news: { about: "The latest news about Solana. Each headline opens the publisher's own article." },
  gainers: { about: "Solana ecosystem coins that rose the most in 24 hours.", method: MIN_VOLUME_METHOD },
  losers: { about: "Solana ecosystem coins that fell the most in 24 hours.", method: MIN_VOLUME_METHOD },
  sectorsUp: { about: "Market sectors, such as AI agents or gaming, whose total value rose the most in 24 hours.", method: MIN_SECTOR_METHOD },
  sectorsDown: { about: "Market sectors whose total value fell the most in 24 hours.", method: MIN_SECTOR_METHOD },
  hotPools: {
    about: "The Solana trading pools getting the most attention in the last 24 hours, with each pool's first token's price and its 24-hour change.",
    method: "GeckoTerminal's trending list, which weighs page views, trades and volume, and checks liquidity and honeypots. Trending is attention, not a sign a token is safe.",
  },
  newPools: {
    about: "The newest Solana trading pools, all opened in the last 48 hours. Most new tokens fail, and many are scams; check a token before you buy.",
    method: "GeckoTerminal's list of the latest pools on Solana, newest first.",
  },
  treasuries: {
    about: "Public companies that hold SOL on their books, largest first, with what it is worth and its share of all SOL.",
    method: "CoinGecko's public treasury data, from company filings and announcements.",
  },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "mood-cap", title: "The whole market", text: "The value of every coin added together, and how it moved in the last day." },
  { target: "mood-fear", title: "The market's mood", text: "Fear & Greed runs from 0 to 100. Up to 30 means people are very scared; above 70 means they are very greedy." },
  { target: "mood-history", title: "Mood over a month", text: "Each bar is one day. A long run of low readings means the market has been under pressure." },
  { target: "mood-trending", title: "What people look up", text: "The coins searched most on CoinGecko in the last day. Popular does not mean safe." },
  { target: "mood-news", title: "Solana news", text: "The latest headlines about Solana. Each one opens the publisher's own article." },
  { target: "mood-pools", title: "Busy trading pools", text: "The Solana pools people trade and look at most today. Busy does not mean safe." },
];

export default function MoodPage() {
  const market = getGlobalMarket();
  const fearHistory = getFearGreedHistory();
  const trending = getTrendingCoins();
  const movers = getSolanaGainersLosers();
  const sectors = getSectors();
  const news = getSolanaNews();
  const solUsd = getFreshPrices(["solana"]).then((prices) => prices.solana?.usd ?? null);
  const hotPools = getTrendingDexPools();
  const newPools = getNewDexPools();
  const treasuries = getSolTreasuries();

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Market mood">
        <StageTrace />
      </PageHeader>
      <PageTour id="mood" steps={TOUR} />
      <LoadBlock waitsFor="global" height={SINCE_LAST_VISIT_HEIGHT} phoneHeight={SINCE_LAST_VISIT_PHONE_HEIGHT} load={Promise.all([market, orNull(solUsd)])}>
        {([global, sol]) => <SinceLastVisit marketCapUsd={global.marketCapUsd} solUsd={sol} fearGreed={global.fearGreed?.value ?? null} />}
      </LoadBlock>
      <Suspense fallback={<StatsSkeleton stage="global" />}>
        <StagePanel stage="global" load={market}>
          {(global) => (
            <div className={grid.stats}>
              <StatCard
                icon="CurrencyDollarBulk"
                title="Crypto market cap"
                term="marketCap"
                tour="mood-cap"
                info={INFO.marketCap}
                value={formatUsd(global.marketCapUsd)}
                tag={changeTag(global.change24h)}
                sentence={`The value of every tracked coin together, and its change in 24 hours. ${formatUsd(global.volumeUsd)} traded in that time.`}
              />
              <StatCard
                icon="Activity"
                title="Fear & Greed"
                term="fearGreed"
                tour="mood-fear"
                info={INFO.fearGreed}
                value={global.fearGreed ? String(global.fearGreed.value) : undefined}
                unit="of 100"
                tag={global.fearGreed ? SENTIMENT[global.fearGreed.sentiment] : undefined}
                empty="No reading today"
                sentence="The market's mood today: 0 when everyone is scared, 100 when everyone is greedy."
              />
              <StatCard
                icon="CirclePercentageBulk"
                title="Dominance"
                info={INFO.dominance}
                value={formatPercent(global.btcDominance)}
                unit="Bitcoin"
                sentence={`Bitcoin's share of the whole crypto market's value. Ether's share is ${formatPercent(global.ethDominance)}.`}
              />
            </div>
          )}
        </StagePanel>
      </Suspense>
      <Panel icon="ChartCapsule" title="Fear & Greed, last 30 days" info={INFO.fearGreedHistory} tour="mood-history">
        <LoadBlock stage="fear" height={BAR_CHART_HEIGHT} phoneHeight={BAR_CHART_PHONE_HEIGHT} load={fearHistory}>
          {(points) =>
            points.length ? (
              <BarChart
                description="Daily CoinGecko Fear and Greed index over the last 30 days"
                labelEvery={5}
                ticks={[0, 25, 50, 75, 100].map((value) => ({ value, label: String(value) }))}
                bars={points.map((point) => ({
                  id: String(point.time),
                  label: dayFormat.format(point.time),
                  value: point.value,
                  tooltip: { title: String(point.value), lines: [SENTIMENT[sentimentOf(point.value)].label] },
                }))}
              />
            ) : (
              <EmptyState icon="ChartCapsule">No Fear &amp; Greed history yet</EmptyState>
            )
          }
        </LoadBlock>
      </Panel>
      <div className={grid.split}>
        <Panel icon="FlameBulk" title="Trending on CoinGecko" info={INFO.trending} tour="mood-trending">
          <LoadBlock stage="trending" height={COIN_LIST_HEIGHT} load={trending}>
            {(coins) => <CoinList coins={coins.map((coin) => ({ ...coin, note: coin.rank ? `Rank ${coin.rank} · ${coin.name}` : coin.name }))} />}
          </LoadBlock>
        </Panel>
        <Panel icon="NewsBulk" title="Solana news" info={INFO.news} tour="mood-news">
          {/** Stretches to the trending list beside it on wide screens, so both panels share one height. */}
          <LoadBlock stage="news" height={NEWS_LIST_HEIGHT} fit="fill" load={news}>
            {(items) => <NewsList items={items} />}
          </LoadBlock>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon="TrendingUpBulk"title="Solana gainers, 24h" info={INFO.gainers}>
          <LoadBlock stage="movers" height={COIN_LIST_HEIGHT} load={movers}>
            {({ gainers }) => <CoinList coins={gainers} />}
          </LoadBlock>
        </Panel>
        <Panel icon="TrendingDownBulk"title="Solana losers, 24h" info={INFO.losers}>
          <LoadBlock stage="movers" height={COIN_LIST_HEIGHT} load={movers}>
            {({ losers }) => <CoinList coins={losers} />}
          </LoadBlock>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon="FlameBulk" title="Hot on Solana DEXs" info={INFO.hotPools} tour="mood-pools">
          <LoadBlock stage="dex" height={COIN_LIST_HEIGHT} load={hotPools}>
            {(pools) => <CoinList coins={pools.map((pool) => poolRow(pool, `${pool.dex} · ${formatUsd(pool.volume24hUsd)} traded in 24h`))} />}
          </LoadBlock>
        </Panel>
        <Panel icon="Clock" title="New Solana pools" info={INFO.newPools}>
          <LoadBlock waitsFor="dex" height={COIN_LIST_HEIGHT} load={newPools}>
            {(pools) => (
              <CoinList
                coins={pools.map((pool) =>
                  poolRow(pool, `${pool.dex} · ${poolAge(pool.ageHours)} old${pool.reserveUsd === null ? "" : ` · ${formatUsd(pool.reserveUsd)} in it`}`),
                )}
              />
            )}
          </LoadBlock>
        </Panel>
      </div>
      <Panel icon="BuildingBankBulk" title="Companies holding SOL" info={INFO.treasuries}>
        <LoadBlock stage="treasuries" height={RANKED_BARS_HEIGHT} load={treasuries}>
          {({ companies, totalSol, totalUsd }) =>
            companies.length ? (
              <RankedBars
                description={`Public companies holding SOL: ${formatAmount(totalSol)} SOL worth ${formatUsd(totalUsd)} in all`}
                labelHeading="Company"
                valueHeading="SOL held"
                rows={companies.map((company) => ({
                  id: `${company.name}-${company.symbol ?? company.country}`,
                  label: company.name,
                  detail: `${formatUsd(company.valueUsd)} · ${formatPercent(company.supplyShare)} of supply`,
                  value: company.holdings,
                  display: `${formatAmount(company.holdings)} SOL`,
                }))}
              />
            ) : (
              <EmptyState icon="BuildingBankBulk">No public company reports holding SOL</EmptyState>
            )
          }
        </LoadBlock>
      </Panel>
      <div className={grid.pair}>
        <Panel icon="LayoutGridBulk" title="Sectors rising"info={INFO.sectorsUp}>
          <LoadBlock stage="sectors" height={SECTOR_LIST_HEIGHT} load={sectors}>
            {({ up }) => <SectorList sectors={up} />}
          </LoadBlock>
        </Panel>
        <Panel icon="LayoutGridBulk" title="Sectors falling"info={INFO.sectorsDown}>
          <LoadBlock stage="sectors" height={SECTOR_LIST_HEIGHT} load={sectors}>
            {({ down }) => <SectorList sectors={down} />}
          </LoadBlock>
        </Panel>
      </div>
    </StageProvider>
  );
}
