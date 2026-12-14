import type { Metadata } from "next";
import { Suspense } from "react";
import { BarChart } from "@/components/charts/BarChart";
import { Badge } from "@/components/dashboard/Badge";
import { CoinList } from "@/components/dashboard/CoinList";
import { DeltaChip } from "@/components/dashboard/DeltaChip";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { GoalCard, GoalFigure } from "@/components/dashboard/GoalCard";
import type { Info } from "@/components/dashboard/InfoButton";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { FEAR_GREED_ABOUT, SENTIMENT, sentimentOf } from "@/components/dashboard/sentiment";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { BAR_CHART_HEIGHT, BAR_CHART_PHONE_HEIGHT, COIN_LIST_HEIGHT } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { StageMarker } from "@/components/loading/StagePanel";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { FUNDING_COINS, FUNDING_PERIOD_HOURS, HOURS_PER_YEAR } from "@/lib/fundingCoins";
import { formatPercent, formatUsd } from "@/lib/format";
import { DEFAULT_DEPOSIT_USD, DEFAULT_RANGE_PERCENT, LP_PAIRS } from "@/lib/lpPairs";
import { RISK_LEVELS } from "@/lib/yieldFinder";
import { getStablecoins } from "@/server/coingecko/listings";
import { getFearGreedHistory, getGlobalMarket, getTrendingCoins } from "@/server/coingecko/market";
import { highestYield, loadOpportunities, rankingYield, safestOption, scoreOpportunities, type FinderResult } from "@/server/earn/opportunities";
import type { Exposure } from "@/server/earn/types";
import { getFundingIntervals } from "@/server/funding/intervals";
import { getPerpTickers } from "@/server/funding/perps";
import { fundingRows, weightedFundingRate } from "@/server/funding/rows";
import { getPairHistory, getPairPools, planPools } from "@/server/lp/planner";
import { getPoolFees } from "@/server/lp/poolFees";
import { countPowers, getSolanaPowersByCoin } from "@/server/stablecoins";
import styles from "./overview.module.css";

export const metadata: Metadata = { title: "Overview" };

const EARN_SOURCES = "Kamino, Jupiter, Save, Project 0, Exponent, Hylo and Solana";
const STAGES: Stage[] = [
  { id: "market", label: "Market", source: "CoinGecko global" },
  { id: "dollar", label: "Dollar yields", source: EARN_SOURCES },
  { id: "sol", label: "SOL yields", source: EARN_SOURCES },
  { id: "safety", label: "Safety scores", source: "CoinGecko onchain tokens" },
  { id: "pools", label: "SOL / USDC pools", source: "CoinGecko pool search and candles, Solana pool accounts" },
  { id: "perps", label: "SOL perps", source: "CoinGecko derivatives" },
  { id: "intervals", label: "Funding intervals", source: "Binance, Bybit, OKX, Gate, Bitget, WhiteBIT" },
  { id: "stablecoins", label: "Stablecoins", source: "CoinGecko markets" },
  { id: "powers", label: "Issuer powers", source: "Solana mint accounts" },
  { id: "fear", label: "Fear & Greed", source: "CoinGecko fear and greed" },
  { id: "trending", label: "Trending", source: "CoinGecko trending" },
];

const INFO = {
  fearGreed: { about: `${FEAR_GREED_ABOUT} Each bar is one day; the latest day is usually yesterday.` },
  trending: { about: "The coins people searched for most on CoinGecko in the last 24 hours. Trending is attention, not a price signal." },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "overview-market", title: "The market in one line", text: "The total value of all crypto and how it moved today, the market's mood, and how much of it sits in Bitcoin." },
  { target: "overview-goals", title: "Five questions, five cards", text: "Each card answers one thing people ask, in plain words, with today's number. Its button opens the section with the full detail." },
  { target: "overview-fear", title: "How scared or greedy people are", text: "Each bar is one day's mood, from 0 (scared) to 100 (greedy). Low readings usually come after prices fall." },
  { target: "overview-trending", title: "What people look up", text: "The coins searched most on CoinGecko in the last day. Popular does not mean safe." },
  { target: "nav-learn", title: "Learn at your own pace", text: "Short lessons explain every part of Solwise with comic stories, hands-on playgrounds and quizzes. Come back any time." },
];

const BALANCED = RISK_LEVELS.find((level) => level.id === "balanced")!;
const LP_PAIR = LP_PAIRS[0];
const SOL_FUNDING = FUNDING_COINS[0];

const POOL_CARD = {
  icon: "ArrowsExchangeBulk",
  kicker: "I want to",
  title: `Provide liquidity on ${LP_PAIR.label}`,
  explain: "Add both tokens to a trading pool and earn a share of its fees. If the price moves a lot, you can end up with less than if you had just held them.",
  href: "/lp",
  action: "Plan a pool",
} as const;

const FUNDING_CARD = {
  icon: "CirclePercentageBulk",
  kicker: "I want to know",
  title: `Are traders betting on ${SOL_FUNDING.label} going up?`,
  explain: "Perps let traders bet on a price without owning the coin. Whichever side is more crowded pays a small fee, called funding, to the other side.",
  href: "/funding",
  action: "See funding",
} as const;

const FREEZE_CARD = {
  icon: "LockBulk",
  kicker: "I want to know",
  title: "Can my stablecoin be frozen?",
  explain: "Stablecoins are tokens built to hold a steady price, usually one dollar. Most are run by a company, and many of these companies can freeze the tokens in any wallet.",
  href: "/stablecoins",
  action: "Check issuers",
} as const;
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** The yield finder's default view: options at the Balanced level, highest yield first. */
const balancedRows = (result: FinderResult) => result.rows.filter((row) => BALANCED.includes(row));

/** The safest option's yield as the headline, and the highest yield with more risk as the note, as on the yield finder. */
function yieldFigures(rows: FinderResult["rows"]) {
  const safest = safestOption(rows);
  const highest = highestYield(rows);
  const safestYield = safest ? rankingYield(safest) : null;
  const highestFigure = highest ? rankingYield(highest) : null;
  return {
    value: safestYield === null ? "None" : formatPercent(safestYield),
    unit: safestYield === null ? undefined : "a year, safest",
    note:
      safest === undefined || safestYield === null
        ? "No option passes the Safe rule today."
        : `${safest.name}, ${safest.platform}. ${
            highestFigure !== null && highestFigure > safestYield
              ? `Up to ${formatPercent(highestFigure)} with more risk.`
              : "It also pays the most today."
          }`,
  };
}

function YieldGoal({ exposure, load }: { exposure: Exposure; load: Promise<FinderResult["rows"]> }) {
  const copy =
    exposure === "dollar"
      ? {
          icon: "MoneybagBulk" as const,
          title: "Earn on my dollars",
          explain: "Put dollar tokens like USDC to work, for example by lending them to borrowers, and earn a yearly rate. Safer places usually pay less.",
          action: "Find dollar yields",
        }
      : {
          icon: "ShieldBulk" as const,
          title: "Earn on my SOL",
          explain: "Stake SOL to help run the Solana network and earn more SOL. Liquid staking hands you a token you can swap back to SOL.",
          action: "Compare SOL yields",
        };
  const card = { kicker: "I want to", href: `/earn?exposure=${exposure}`, ...copy };
  return (
    <LoadBlock waitsFor={exposure} shape={<GoalCard {...card} />} load={load}>
      {(rows) => (
        <GoalCard {...card}>
          <GoalFigure {...yieldFigures(rows)} />
        </GoalCard>
      )}
    </LoadBlock>
  );
}

export default function OverviewPage() {
  const market = getGlobalMarket();

  const dollarSourced = loadOpportunities("dollar");
  const solSourced = loadOpportunities("sol");
  const dollarRows = dollarSourced.then(scoreOpportunities).then(balancedRows);
  const solRows = solSourced.then(scoreOpportunities).then(balancedRows);

  const lpRows = getPairPools(LP_PAIR).then(async (pairPools) => {
    const [fees, history] = await Promise.all([getPoolFees(pairPools.pools.map((pool) => pool.address)), getPairHistory(pairPools)]);
    return history.prices.length ? planPools(pairPools.pools, fees, history, DEFAULT_DEPOSIT_USD, DEFAULT_RANGE_PERCENT) : [];
  });

  const tickers = getPerpTickers(SOL_FUNDING.id);
  const funding = tickers.then(async (perps) => fundingRows(perps, await getFundingIntervals(perps)));

  const stablecoins = getStablecoins();
  const powers = stablecoins.then(getSolanaPowersByCoin);

  const fearHistory = getFearGreedHistory();
  const trending = getTrendingCoins();

  return (
    <StageProvider stages={STAGES}>
      <PageHeader title="Overview">
        <StageTrace />
      </PageHeader>
      <PageTour id="overview" steps={TOUR} />
      <LoadBlock stage="market" height={30} phoneHeight={106} load={market}>
        {(global) => (
          <div className={styles.strip} data-tour="overview-market">
            <span className={styles.pill}>
              Crypto market <b className="tabular">{formatUsd(global.marketCapUsd)}</b>
              <DeltaChip value={global.change24h} />
            </span>
            {global.fearGreed && (
              <span className={styles.pill}>
                Fear &amp; Greed <b className="tabular">{global.fearGreed.value}</b>
                <Badge tone={SENTIMENT[global.fearGreed.sentiment].tone}>{SENTIMENT[global.fearGreed.sentiment].label}</Badge>
              </span>
            )}
            <span className={styles.pill}>
              Bitcoin&apos;s share <b className="tabular">{formatPercent(global.btcDominance)}</b>
            </span>
          </div>
        )}
      </LoadBlock>
      <Suspense fallback={null}>
        <StageMarker stage="dollar" load={dollarSourced} />
        <StageMarker stage="sol" load={solSourced} />
        <StageMarker stage="safety" load={Promise.all([dollarRows, solRows])} />
        <StageMarker stage="perps" load={tickers} />
        <StageMarker stage="stablecoins" load={stablecoins} />
      </Suspense>
      <div className={styles.goals} data-tour="overview-goals">
        <YieldGoal exposure="dollar" load={dollarRows} />
        <YieldGoal exposure="sol" load={solRows} />
        <LoadBlock stage="pools" shape={<GoalCard {...POOL_CARD} />} load={lpRows}>
          {(rows) => {
            const best = rows.filter((row) => row.netUsd !== null).sort((a, b) => b.netUsd! - a.netUsd!)[0];
            const net = best?.netUsd ?? null;
            return (
              <GoalCard {...POOL_CARD}>
                <GoalFigure
                  value={net === null ? "None" : `${net >= 0 ? "+" : "−"}${formatUsd(Math.abs(net))}`}
                  unit={net === null ? undefined : `on ${formatUsd(DEFAULT_DEPOSIT_USD)}`}
                  negative={net !== null && net < 0}
                  note={
                    net === null
                      ? "No pool has enough history to estimate yet."
                      : `Best pool over the last ${best.windowDays} days: fees earned minus the loss from the price move.`
                  }
                />
              </GoalCard>
            );
          }}
        </LoadBlock>
        <LoadBlock stage="intervals" shape={<GoalCard {...FUNDING_CARD} />} load={funding}>
          {(rows) => {
            const yearly = rows.length ? (weightedFundingRate(rows) * HOURS_PER_YEAR) / FUNDING_PERIOD_HOURS : null;
            return (
              <GoalCard {...FUNDING_CARD}>
                <GoalFigure
                  value={yearly === null ? "None" : formatPercent(yearly, true)}
                  unit={yearly === null ? undefined : "a year"}
                  negative={yearly !== null && yearly < 0}
                  note={
                    yearly === null
                      ? "No market with a confirmed funding interval right now."
                      : `${yearly >= 0 ? "Positive: those betting on a rise pay" : "Negative: those betting on a fall pay"}, across ${rows.length} markets.`
                  }
                />
              </GoalCard>
            );
          }}
        </LoadBlock>
        <LoadBlock stage="powers" shape={<GoalCard {...FREEZE_CARD} />} load={powers}>
          {(byCoin) => {
            const total = Object.keys(byCoin).length;
            return (
              <GoalCard {...FREEZE_CARD}>
                <GoalFigure
                  value={total ? `${countPowers(byCoin, "canFreeze", "yes")} of ${total}` : "None"}
                  unit={total ? "can" : undefined}
                  note={total ? "Large stablecoins on Solana whose issuer can freeze them, read from the chain." : "No stablecoin on Solana could be read."}
                />
              </GoalCard>
            );
          }}
        </LoadBlock>
      </div>
      <div className={grid.split}>
        <Panel icon="ChartCapsule" title="Fear & Greed, last 30 days" info={INFO.fearGreed} term="fearGreed" tour="overview-fear">
          <LoadBlock
            stage="fear"
            lead={<p className={styles.plain}>This index shows the market&apos;s mood, from 0 when everyone is scared to 100 when everyone is greedy.</p>}
            height={BAR_CHART_HEIGHT}
            phoneHeight={BAR_CHART_PHONE_HEIGHT}
            fit="fill"
            load={fearHistory}
          >
            {(points) =>
              points.length ? (
                <BarChart
                  description="Daily CoinGecko Fear and Greed index over the last 30 days"
                  labelEvery={5}
                  fill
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
        <Panel icon="FlameBulk" title="Trending on CoinGecko" info={INFO.trending} tour="overview-trending">
          <LoadBlock
            stage="trending"
            lead={<p className={styles.plain}>The coins people looked up most in the last day. Popular does not mean safe.</p>}
            height={COIN_LIST_HEIGHT}
            load={trending}
          >
            {(coins) => <CoinList coins={coins.map((coin) => ({ ...coin, note: coin.rank ? `Rank ${coin.rank} · ${coin.name}` : coin.name }))} />}
          </LoadBlock>
        </Panel>
      </div>
    </StageProvider>
  );
}
