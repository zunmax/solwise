import type { Metadata } from "next";
import { Suspense } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { RankedBars } from "@/components/charts/RankedBars";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LpTable } from "@/components/dashboard/LpTable";
import grid from "@/components/dashboard/PageGrid.module.css";
import type { Info } from "@/components/dashboard/InfoButton";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerSentence } from "@/components/dashboard/PlannerSentence";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { LINE_CHART_HEIGHT, LINE_CHART_PHONE_HEIGHT, RANKED_BARS_HEIGHT, STAT_CARD_HEIGHT, tableHeight } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { BlockSkeleton, SentenceSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { AmountSelect } from "@/components/ui/AmountSelect";
import { LinkSelect } from "@/components/ui/LinkSelect";
import { niceTicks } from "@/lib/chartScale";
import { changeDirection, formatPercent, formatRatio, formatUsd } from "@/lib/format";
import { DEFAULT_DEPOSIT_USD, DEFAULT_RANGE_PERCENT, LP_PAIRS } from "@/lib/lpPairs";
import { DEFAULT_HISTORY_DAYS, getPairHistory, getPairPools, HISTORY_CHOICES, planPools, type HistoryDays } from "@/server/lp/planner";
import { getPoolFees } from "@/server/lp/poolFees";

export const metadata: Metadata = { title: "LP planner" };

const STAGES: Stage[] = [
  { id: "pools", label: "Pools", source: "CoinGecko pool search" },
  { id: "fees", label: "Fee rates", source: "Solana pool accounts" },
  { id: "history", label: "Volume and price", source: "CoinGecko pool candles" },
];
const ESTIMATE = "These are Solwise's own estimates from past data, not financial advice.";

const INFO = {
  pools: {
    about: "How many pools hold exactly these two tokens on Orca, Raydium and Meteora, and how much money sits in them.",
    method: "Pools are matched by token address, never by name, so copycat pools are left out. Pools under $50k are skipped.",
  },
  fees: {
    about: "The swap fee each pool charges, cheapest first.",
    method: "Read from each pool's own account on Solana. Meteora DLMM shows its base fee and adds more when prices move fast.",
  },
  price: {
    about: "How the first token's price moved against the second over the days you chose. Price moves cause impermanent loss.",
  },
  table: {
    about: "What a deposit made at the start of the days you chose would have earned in each pool: fees earned minus impermanent loss.",
    method: `Fees use each pool's daily volume over those days, shared by the pool's reserve today, so a pool that grew or shrank a lot over 90 or 180 days is estimated less well. A pool younger than the period earns only from its first day. Concentrated pools earn only on days the price ends inside your range. Impermanent loss compares the pool with just holding both tokens. ${ESTIMATE}`,
  },
  feesChart: {
    about: "The fees each pool would have paid on your deposit over the days you chose, before impermanent loss.",
    method: ESTIMATE,
  },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "lp-controls", title: "Set up your pool", text: "Tap the underlined words to pick a pair of tokens, how much you would put in, and how wide a price range to use. Everything below updates to match." },
  { target: "lp-fees", title: "What each pool charges", text: "Every swap pays the pool a small fee. That fee is where your earnings come from." },
  { target: "lp-price", title: "How far the prices moved", text: "When the two tokens move apart, you end up with less than if you had just held them. That is impermanent loss." },
  { target: "lp-table", title: "The result for each pool", text: "Fees earned minus impermanent loss gives the Net column. Positive means the pool beat simply holding both tokens." },
  { target: "lp-chart", title: "Pools side by side", text: "The fees each pool would have paid on your deposit, as a chart, so you can compare them at a glance." },
];

/** A price move this large or larger shows as a warning, since it brings real impermanent loss. */
const BIG_MOVE_PERCENT = 5;
const DEPOSIT_PRESETS = [1_000, 10_000, 100_000];
const RANGE_PRESETS = [5, 10, 20, 50];

/** The planner's settings as one sentence. Every choice is a link that keeps the other settings. */
function LpSentence({ pairId, depositUsd, rangePercent, days }: { pairId: string; depositUsd: number; rangePercent: number; days: HistoryDays }) {
  const settings = { pair: pairId, deposit: String(depositUsd), range: String(rangePercent), days: String(days) };
  const href = (change: Partial<typeof settings>) => `/lp?${new URLSearchParams({ ...settings, ...change })}`;
  const pair = LP_PAIRS.find((entry) => entry.id === pairId) ?? LP_PAIRS[0];
  return (
    <PlannerSentence tour="lp-controls">
      If I put{" "}
      <AmountSelect
        label="Deposit"
        display={formatUsd(depositUsd)}
        presets={DEPOSIT_PRESETS.map((amount) => ({ label: formatUsd(amount), href: href({ deposit: String(amount) }), active: amount === depositUsd }))}
        field={{ path: "/lp", name: "deposit", value: depositUsd, min: 100, max: 10_000_000, prefix: "$", keep: { pair: pairId, range: settings.range, days: settings.days } }}
      />{" "}
      into{" "}
      <LinkSelect label="Pair" selected={pair.id} options={LP_PAIRS.map((entry) => ({ id: entry.id, label: entry.label, href: href({ pair: entry.id }) }))} /> pools
      with a{" "}
      <AmountSelect
        label="Price range"
        display={`±${rangePercent}%`}
        presets={RANGE_PRESETS.map((range) => ({ label: `±${range}%`, href: href({ range: String(range) }), active: range === rangePercent }))}
        field={{ path: "/lp", name: "range", value: rangePercent, min: 1, max: 90, prefix: "±", suffix: "%", keep: { pair: pairId, deposit: settings.deposit, days: settings.days } }}
      />{" "}
      price range, here is how the last{" "}
      <LinkSelect label="Period" selected={String(days)} options={HISTORY_CHOICES.map((choice) => ({ id: String(choice), label: `${choice} days`, href: href({ days: String(choice) }) }))} /> would
      have gone.
    </PlannerSentence>
  );
}

/** Reads a number from the URL, falling back to `fallback` when it is missing or outside [min, max]. */
function readNumber(value: string | string[] | undefined, fallback: number, min: number, max: number): number {
  const number = Number(value);
  return typeof value === "string" && Number.isFinite(number) && number >= min && number <= max ? number : fallback;
}

async function Planner({ searchParams }: Pick<PageProps<"/lp">, "searchParams">) {
  const query = await searchParams;
  const pair = LP_PAIRS.find((entry) => entry.id === query.pair) ?? LP_PAIRS[0];
  const depositUsd = readNumber(query.deposit, DEFAULT_DEPOSIT_USD, 100, 10_000_000);
  const rangePercent = readNumber(query.range, DEFAULT_RANGE_PERCENT, 1, 90);
  const days = HISTORY_CHOICES.find((choice) => String(choice) === query.days) ?? DEFAULT_HISTORY_DAYS;
  const [baseSymbol, quoteSymbol] = pair.label.split(" / ");

  const pairPools = getPairPools(pair);
  const fees = pairPools.then(({ pools }) => getPoolFees(pools.map((pool) => pool.address)));
  const history = pairPools.then((found) => getPairHistory(found, days));
  const rows = Promise.all([pairPools, fees, history]).then(([{ pools }, feeByPool, pairHistory]) =>
    pairHistory.prices.length ? planPools(pools, feeByPool, pairHistory, depositUsd, rangePercent) : [],
  );

  return (
    <StageProvider key={`${pair.id}:${depositUsd}:${rangePercent}:${days}`} stages={STAGES}>
      <PageHeader title="LP planner">
        <StageTrace />
      </PageHeader>
      <PageTour id="lp" steps={TOUR} />
      <LpSentence pairId={pair.id} depositUsd={depositUsd} rangePercent={rangePercent} days={days} />
      <div className={grid.stats}>
        <LoadBlock stage="pools" height={STAT_CARD_HEIGHT} load={pairPools}>
          {({ pools }) => (
            <StatCard
              icon="Stack2Bulk"
              title="Pool reserves"
              info={INFO.pools}
              value={pools.length ? formatUsd(pools.reduce((sum, pool) => sum + pool.reserveUsd, 0)) : undefined}
              unit={`in ${pools.length} ${pools.length === 1 ? "pool" : "pools"}`}
              empty="No pools found"
              sentence={
                pools.length
                  ? `The money in ${pair.label} pools on Orca, Raydium and Meteora. Pools under $50k are left out.`
                  : `No ${pair.label} pool on Orca, Raydium or Meteora holds $50k or more.`
              }
            />
          )}
        </LoadBlock>
        <LoadBlock stage="fees" height={STAT_CARD_HEIGHT} load={Promise.all([pairPools, fees])}>
          {([{ pools }, feeByPool]) => {
            const rates = pools.flatMap((pool) => (feeByPool[pool.address] ? [feeByPool[pool.address].feeRate * 100] : []));
            const lowest = Math.min(...rates);
            const highest = Math.max(...rates);
            const missing = pools.length - rates.length;
            return (
              <StatCard
                icon="ReceiptDollarBulk"
                title="Fee tiers"
                term="swapFee"
                tour="lp-fees"
                info={INFO.fees}
                value={rates.length ? (lowest === highest ? formatPercent(lowest) : `${formatPercent(lowest)}–${formatPercent(highest)}`) : undefined}
                tag={rates.length ? { label: `${rates.length} of ${pools.length} read`, tone: missing ? "neutral" : "good" } : undefined}
                empty="No fee known"
                sentence={
                  rates.length
                    ? `Each swap pays the pool this share of the trade. ${missing ? `${missing} of the pools' fees could not be read.` : "Every fee was read from its pool on Solana."}`
                    : "No pool's fee could be read from Solana yet."
                }
              />
            );
          }}
        </LoadBlock>
        <LoadBlock stage="history" height={STAT_CARD_HEIGHT} load={history}>
          {({ prices }) => {
            if (prices.length < 2) {
              return (
                <StatCard
                  icon="ChartLineBulk"
                  title="Price move"
                  tour="lp-price"
                  info={INFO.price}
                  empty="No price history yet"
                  sentence={`CoinGecko has too few days of ${baseSymbol} in ${quoteSymbol} to show a move.`}
                />
              );
            }
            const then = prices[0].price;
            const now = prices[prices.length - 1].price;
            const change = (now / then - 1) * 100;
            const direction = changeDirection(change);
            const moved = direction === "flat" ? "stayed level" : `${direction === "up" ? "rose" : "fell"} ${formatPercent(Math.abs(change))}`;
            return (
              <StatCard
                icon="ChartLineBulk"
                title="Price move"
                tour="lp-price"
                info={INFO.price}
                value={formatRatio(now, "")}
                unit={`${quoteSymbol} now`}
                tag={{ label: formatPercent(change, true), tone: Math.abs(change) < BIG_MOVE_PERCENT ? "good" : "warn" }}
                sentence={`${baseSymbol} ${moved} against ${quoteSymbol} in ${prices.length} days, from ${formatRatio(then, "")}. Big moves cause impermanent loss.`}
              />
            );
          }}
        </LoadBlock>
      </div>
      <Panel icon="ArrowsExchangeBulk" title={`${pair.label} pools`} info={INFO.table} tour="lp-table">
        <LoadBlock waitsFor="history" height={tableHeight(6.5)} load={rows}>
          {(planned) =>
            planned.length ? <LpTable rows={planned} /> : <EmptyState icon="ArrowsExchangeBulk">No pools with $50k or more in reserves</EmptyState>
          }
        </LoadBlock>
      </Panel>
      <div className={grid.pair}>
        <Panel icon="ListBulk" title="Fees earned by pool" info={INFO.feesChart} term="feesEarned" tour="lp-chart">
          {/** Stretches to the price chart beside it on wide screens, so both panels share one height. */}
          <LoadBlock waitsFor="history" height={RANKED_BARS_HEIGHT} fit="fill" load={rows}>
            {(planned) => {
              const earning = planned.filter((row) => (row.feesUsd ?? 0) > 0);
              if (!earning.length) return <EmptyState icon="ListBulk">No fee estimates yet</EmptyState>;
              return (
                <RankedBars
                  description={`Estimated fees for a ${formatUsd(depositUsd)} deposit in each pool`}
                  labelHeading="Pool"
                  valueHeading="Fees"
                  rows={earning.map((row) => ({
                    id: row.address,
                    label: row.kind,
                    /** The fee and reserve tell apart pools of one DEX, and match the table's columns. */
                    detail: `${formatPercent(row.feeRate! * 100)} fee · ${formatUsd(row.reserveUsd)} reserve`,
                    value: row.feesUsd!,
                    display: formatUsd(row.feesUsd!),
                  }))}
                />
              );
            }}
          </LoadBlock>
        </Panel>
        <Panel icon="ChartLineBulk" title={`${baseSymbol} in ${quoteSymbol}`} info={INFO.price}>
          <LoadBlock stage="history" height={LINE_CHART_HEIGHT} phoneHeight={LINE_CHART_PHONE_HEIGHT} load={history}>
            {({ prices }) => {
              if (prices.length < 2) return <EmptyState icon="ChartLineBulk">No price history yet</EmptyState>;
              const values = prices.map((point) => point.price);
              return (
                <LineChart
                  description={`Price of ${baseSymbol} in ${quoteSymbol} over ${prices.length} days`}
                  unit={quoteSymbol}
                  points={prices.map((point) => ({ time: point.time, value: point.price }))}
                  ticks={niceTicks(Math.min(...values), Math.max(...values)).map((value) => ({ value, label: formatRatio(value, "") }))}
                />
              );
            }}
          </LoadBlock>
        </Panel>
      </div>
    </StageProvider>
  );
}

export default function LpPage({ searchParams }: PageProps<"/lp">) {
  return (
    <Suspense
      fallback={
        <StageProvider stages={STAGES}>
          <PageHeader title="LP planner">
            <StageTrace />
          </PageHeader>
          <SentenceSkeleton
            sentence={<LpSentence pairId={LP_PAIRS[0].id} depositUsd={DEFAULT_DEPOSIT_USD} rangePercent={DEFAULT_RANGE_PERCENT} days={DEFAULT_HISTORY_DAYS} />}
          />
          <StatsSkeleton />
          <BlockSkeleton height={480} />
        </StageProvider>
      }
    >
      <Planner searchParams={searchParams} />
    </Suspense>
  );
}
