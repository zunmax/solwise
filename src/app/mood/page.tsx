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
import { CoinList } from "@/components/dashboard/CoinList";
import { NewsList, SectorList } from "@/components/dashboard/MarketLists";
import grid from "@/components/dashboard/PageGrid.module.css";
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
                badge={{ label: formatPercent(global.change24h, true), tone: global.change24h >= 0 ? "good" : "bad" }}
                metrics={[
                  { value: formatUsd(global.marketCapUsd), label: "Market cap" },
                  { value: formatUsd(global.volumeUsd), label: "Volume" },
                ]}
              />
              <StatCard
                icon={Activity01Icon}
                title="Fear & Greed"
                note="CoinGecko index, 0 to 100"
                badge={global.fearGreed ? SENTIMENT[global.fearGreed.sentiment] : undefined}
                metrics={[{ value: global.fearGreed ? String(global.fearGreed.value) : "None", label: "Today" }]}
              />
              <StatCard
                icon={PieChartIcon}
                title="Dominance"
                note="Share of total market cap"
                metrics={[
                  { value: formatPercent(global.btcDominance), label: "BTC" },
                  { value: formatPercent(global.ethDominance), label: "ETH" },
                ]}
              />
            </div>
          )}
        </StagePanel>
      </Suspense>
      <Panel icon={ChartColumnIcon} title="Fear & Greed, last 30 days" source="CoinGecko /global/fear_and_greed_chart">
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
        <Panel icon={Fire02Icon} title="Trending on CoinGecko" source="CoinGecko /search/trending">
          <Suspense fallback={<BlockSkeleton height={510} />}>
            <StagePanel stage="trending" load={trending}>
              {(coins) => (
                <CoinList coins={coins.map((coin) => ({ ...coin, note: coin.rank ? `Rank ${coin.rank} · ${coin.name}` : coin.name }))} />
              )}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon={News01Icon} title="Solana news" source="CoinGecko /news; articles belong to their publishers">
          <Suspense fallback={<BlockSkeleton height={418} />}>
            <StagePanel stage="news" load={news}>
              {(items) => <NewsList items={items} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon={ChartIncreaseIcon} title="Solana gainers, 24h" source="CoinGecko /coins/megafilter, volume over $50k">
          <Suspense fallback={<BlockSkeleton height={510} />}>
            <StagePanel stage="movers" load={movers}>
              {({ gainers }) => <CoinList coins={gainers} />}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon={ChartDecreaseIcon} title="Solana losers, 24h" source="CoinGecko /coins/megafilter, volume over $50k">
          <Suspense fallback={<BlockSkeleton height={510} />}>
            <StagePanel stage="movers" load={movers}>
              {({ losers }) => <CoinList coins={losers} />}
            </StagePanel>
          </Suspense>
        </Panel>
      </div>
      <div className={grid.pair}>
        <Panel icon={GridViewIcon} title="Sectors rising" source="CoinGecko /coins/categories, market cap over $100M">
          <Suspense fallback={<BlockSkeleton height={480} />}>
            <StagePanel stage="sectors" load={sectors}>
              {({ up }) => <SectorList sectors={up} />}
            </StagePanel>
          </Suspense>
        </Panel>
        <Panel icon={GridViewIcon} title="Sectors falling" source="CoinGecko /coins/categories, market cap over $100M">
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
