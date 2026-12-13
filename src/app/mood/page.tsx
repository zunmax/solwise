import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { CoinList } from "@/components/dashboard/CoinList";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { NewsList, SectorList } from "@/components/dashboard/MarketLists";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { formatPercent, formatUsd } from "@/lib/format";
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
];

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
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "mood-cap", title: "The whole market", text: "The value of every coin added together, and how it moved in the last day." },
  { target: "mood-fear", title: "The market's mood", text: "Fear & Greed runs from 0 to 100. Up to 30 means people are very scared; above 70 means they are very greedy." },
  { target: "mood-history", title: "Mood over a month", text: "Each bar is one day. A long run of low readings means the market has been under pressure." },
  { target: "mood-trending", title: "What people look up", text: "The coins searched most on CoinGecko in the last day. Popular does not mean safe." },
  { target: "mood-news", title: "Solana news", text: "The latest headlines about Solana. Each one opens the publisher's own article." },
];

export default function MoodPage() {
  const market = getGlobalMarket();
  const fearHistory = getFearGreedHistory();
  const trending = getTrendingCoins();
  const movers = getSolanaGainersLosers();
  const sectors = getSectors();
  const news = getSolanaNews();

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Market mood">
        <StageTrace />
      </PageHeader>
      <PageTour id="mood" steps={TOUR} />
      <Suspense fallback={<StatsSkeleton stage="global" />}>
        <StagePanel stage="global" load={market}>
          {(global) => (
            <div className={grid.stats}>
              <StatCard
                icon="CurrencyDollarBulk"
                title="Crypto market cap"
                term="marketCap"
                tour="mood-cap"
                note="Last 24 hours"
                info={INFO.marketCap}
                delta={global.change24h}
                metrics={[
                  { value: formatUsd(global.marketCapUsd), label: "Market cap" },
                  { value: formatUsd(global.volumeUsd), label: "Volume" },
                ]}
              />
              <StatCard
                icon="Activity"
                title="Fear & Greed"
                term="fearGreed"
                tour="mood-fear"
                note="Index from 0 to 100"
                info={INFO.fearGreed}
                badge={global.fearGreed ? SENTIMENT[global.fearGreed.sentiment] : undefined}
                metrics={[{ value: global.fearGreed ? String(global.fearGreed.value) : "None", label: "Today" }]}
                meter={global.fearGreed ? { share: global.fearGreed.value / 100, label: "Fear and Greed index out of 100" } : undefined}
              />
              <StatCard
                icon="CirclePercentageBulk"
                title="Dominance"
                note="Share of total market cap"
                info={INFO.dominance}
                metrics={[
                  { value: formatPercent(global.btcDominance), label: "BTC" },
                  { value: formatPercent(global.ethDominance), label: "ETH" },
                ]}
                meter={{ share: global.btcDominance / 100, label: "Bitcoin's share of the market cap" }}
              />
            </div>
          )}
        </StagePanel>
      </Suspense>
      <Panel icon="ChartCapsule" title="Fear & Greed, last 30 days" info={INFO.fearGreedHistory} tour="mood-history">
        <Suspense fallback={<BlockSkeleton height={360} stage="fear" />}>
          <StagePanel stage="fear" load={fearHistory}>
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
          </StagePanel>
        </Suspense>
      </Panel>
      <div className={grid.split}>
        <Panel icon="FlameBulk" title="Trending on CoinGecko" info={INFO.trending} tour="mood-trending">
          <Suspense fallback={<BlockSkeleton height={510} stage="trending" />}>
            <StagePanel stage="trending" load={trending}>
              {(coins) => (
                <CoinList coins={coins.map((coin) => ({ ...coin, note: coin.rank ? `Rank ${coin.rank} · ${coin.name}` : coin.name }))} />
              )}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon="NewsBulk" title="Solana news" info={INFO.news} tour="mood-news">
          <Suspense fallback={<BlockSkeleton height={510} stage="news" />}>
            <StagePanel stage="news" load={news}>
              {(items) => <NewsList items={items} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon="TrendingUpBulk"title="Solana gainers, 24h" info={INFO.gainers}>
          <Suspense fallback={<BlockSkeleton height={510} stage="movers" />}>
            <StagePanel stage="movers" load={movers}>
              {({ gainers }) => <CoinList coins={gainers} />}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon="TrendingDownBulk"title="Solana losers, 24h" info={INFO.losers}>
          <Suspense fallback={<BlockSkeleton height={510} stage="movers" />}>
            <StagePanel stage="movers" load={movers}>
              {({ losers }) => <CoinList coins={losers} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon="LayoutGridBulk" title="Sectors rising"info={INFO.sectorsUp}>
          <Suspense fallback={<BlockSkeleton height={480} stage="sectors" />}>
            <StagePanel stage="sectors" load={sectors}>
              {({ up }) => <SectorList sectors={up} />}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon="LayoutGridBulk" title="Sectors falling"info={INFO.sectorsDown}>
          <Suspense fallback={<BlockSkeleton height={480} stage="sectors" />}>
            <StagePanel stage="sectors" load={sectors}>
              {({ down }) => <SectorList sectors={down} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
    </StageProvider>
  );
}
