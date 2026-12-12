import {
  Activity01Icon,
  ChartColumnIcon,
  ChartDecreaseIcon,
  ChartIncreaseIcon,
  DollarCircleIcon,
  Fire02Icon,
  GridViewIcon,
  News01Icon,
  PieChartIcon,
} from "@hugeicons/core-free-icons";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { changeTone } from "@/components/dashboard/Badge";
import { CoinList } from "@/components/dashboard/CoinList";
import { NewsList, SectorList } from "@/components/dashboard/MarketLists";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { StatCard } from "@/components/dashboard/StatCard";
import { BlockSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StagePanel } from "@/components/loading/StagePanel";
import { StageBar, StageProvider, type Stage } from "@/components/loading/Stages";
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
import { SENTIMENT, sentimentOf } from "@/components/dashboard/sentiment";

const STAGES: Stage[] = [
  { id: "global", label: "Market", source: "CoinGecko /global" },
  { id: "fear", label: "Fear & Greed", source: "CoinGecko /global/fear_and_greed_chart" },
  { id: "trending", label: "Trending", source: "CoinGecko /search/trending" },
  { id: "movers", label: "Solana movers", source: "CoinGecko /coins/megafilter" },
  { id: "sectors", label: "Sectors", source: "CoinGecko /coins/categories" },
  { id: "news", label: "News", source: "CoinGecko /news" },
];

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const FEAR_GREED_ABOUT =
  "CoinGecko's Fear & Greed index runs from 0 to 100. Up to 30 is extreme fear, 31 to 45 fear, 46 to 55 neutral, 56 to 70 greed, and above 70 extreme greed.";

const INFO = {
  marketCap: {
    about: "The value of every coin CoinGecko tracks added together, how it changed over 24 hours, and how much traded.",
    data: "CoinGecko /global.",
  },
  fearGreed: { about: FEAR_GREED_ABOUT, data: "CoinGecko /global." },
  dominance: {
    about: "How much of the whole crypto market's value sits in Bitcoin and in Ether. A rising Bitcoin share often means money is leaving smaller coins.",
    data: "CoinGecko /global.",
  },
  fearGreedHistory: {
    about: `${FEAR_GREED_ABOUT} Each bar is one day; the latest day is usually yesterday.`,
    data: "CoinGecko /global/fear_and_greed_chart.",
  },
  trending: {
    about: "The coins people searched for most on CoinGecko in the last 24 hours. Trending is attention, not a price signal.",
    data: "CoinGecko /search/trending.",
  },
  news: {
    about: "The latest news about Solana. Each headline opens the publisher's own article.",
    data: "CoinGecko /news, filtered to Solana. Articles belong to their publishers.",
  },
  gainers: {
    about: "Solana ecosystem coins that rose the most in 24 hours.",
    method: "Only coins that traded at least $50k in 24 hours are listed, so tiny illiquid coins do not crowd the list.",
    data: "CoinGecko /coins/megafilter, Solana ecosystem category.",
  },
  losers: {
    about: "Solana ecosystem coins that fell the most in 24 hours.",
    method: "Only coins that traded at least $50k in 24 hours are listed, so tiny illiquid coins do not crowd the list.",
    data: "CoinGecko /coins/megafilter, Solana ecosystem category.",
  },
  sectorsUp: {
    about: "Market sectors, such as AI agents or gaming, whose total value rose the most in 24 hours.",
    method: "Sectors worth less than $100M are left out, because tiny sectors swing by thousands of percent.",
    data: "CoinGecko /coins/categories.",
  },
  sectorsDown: {
    about: "Market sectors whose total value fell the most in 24 hours.",
    method: "Sectors worth less than $100M are left out, because tiny sectors swing by thousands of percent.",
    data: "CoinGecko /coins/categories.",
  },
} satisfies Record<string, Info>;

export default function MoodPage() {
  const market = getGlobalMarket();
  const fearHistory = getFearGreedHistory();
  const trending = getTrendingCoins();
  const movers = getSolanaGainersLosers();
  const sectors = getSectors();
  const news = getSolanaNews();

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Market mood" />
      <StageBar />
      <Suspense fallback={<StatsSkeleton />}>
        <StagePanel stage="global" load={market}>
          {(global) => (
            <div className={grid.stats}>
              <StatCard
                icon={DollarCircleIcon}
                title="Crypto market cap"
                note="Last 24 hours"
                info={INFO.marketCap}
                badge={{ label: formatPercent(global.change24h, true), tone: changeTone(global.change24h) }}
                metrics={[
                  { value: formatUsd(global.marketCapUsd), label: "Market cap" },
                  { value: formatUsd(global.volumeUsd), label: "Volume" },
                ]}
              />
              <StatCard
                icon={Activity01Icon}
                title="Fear & Greed"
                note="CoinGecko index, 0 to 100"
                info={INFO.fearGreed}
                badge={global.fearGreed ? SENTIMENT[global.fearGreed.sentiment] : undefined}
                metrics={[{ value: global.fearGreed ? String(global.fearGreed.value) : "None", label: "Today" }]}
              />
              <StatCard
                icon={PieChartIcon}
                title="Dominance"
                note="Share of total market cap"
                info={INFO.dominance}
                metrics={[
                  { value: formatPercent(global.btcDominance), label: "BTC" },
                  { value: formatPercent(global.ethDominance), label: "ETH" },
                ]}
              />
            </div>
          )}
        </StagePanel>
      </Suspense>
      <Panel icon={ChartColumnIcon} title="Fear & Greed, last 30 days" info={INFO.fearGreedHistory}>
        <Suspense fallback={<BlockSkeleton height={360} />}>
          <StagePanel stage="fear" load={fearHistory}>
            {(points) => (
              <BarChart
                description="Daily CoinGecko Fear and Greed index over the last 30 days"
                labelEvery={5}
                ticks={[0, 25, 50, 75, 100].map((value) => ({ value, label: String(value) }))}
                bars={points.map((point) => ({
                  id: String(point.time),
                  label: dayFormat.format(point.time),
                  value: point.value,
                  tooltip: { title: String(point.value), lines: [SENTIMENT[sentimentOf(point.value)].label, dayFormat.format(point.time)] },
                }))}
              />
            )}
          </StagePanel>
        </Suspense>
      </Panel>
      <div className={grid.split}>
        <Panel icon={Fire02Icon} title="Trending on CoinGecko" info={INFO.trending}>
          <Suspense fallback={<BlockSkeleton height={510} />}>
            <StagePanel stage="trending" load={trending}>
              {(coins) => (
                <CoinList coins={coins.map((coin) => ({ ...coin, note: coin.rank ? `Rank ${coin.rank} · ${coin.name}` : coin.name }))} />
              )}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon={News01Icon} title="Solana news" info={INFO.news}>
          <Suspense fallback={<BlockSkeleton height={510} />}>
            <StagePanel stage="news" load={news}>
              {(items) => <NewsList items={items} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon={ChartIncreaseIcon} title="Solana gainers, 24h" info={INFO.gainers}>
          <Suspense fallback={<BlockSkeleton height={510} />}>
            <StagePanel stage="movers" load={movers}>
              {({ gainers }) => <CoinList coins={gainers} />}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon={ChartDecreaseIcon} title="Solana losers, 24h" info={INFO.losers}>
          <Suspense fallback={<BlockSkeleton height={510} />}>
            <StagePanel stage="movers" load={movers}>
              {({ losers }) => <CoinList coins={losers} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon={GridViewIcon} title="Sectors rising" info={INFO.sectorsUp}>
          <Suspense fallback={<BlockSkeleton height={480} />}>
            <StagePanel stage="sectors" load={sectors}>
              {({ up }) => <SectorList sectors={up} />}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon={GridViewIcon} title="Sectors falling" info={INFO.sectorsDown}>
          <Suspense fallback={<BlockSkeleton height={480} />}>
            <StagePanel stage="sectors" load={sectors}>
              {({ down }) => <SectorList sectors={down} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
    </StageProvider>
  );
}
