import type { Metadata } from "next";
import { Suspense } from "react";
import { LineChart } from "@/components/charts/LineChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import type { Info } from "@/components/dashboard/InfoButton";
import grid from "@/components/dashboard/PageGrid.module.css";
import { Panel } from "@/components/dashboard/Panel";
import { PlannerSentence } from "@/components/dashboard/PlannerSentence";
import { changeTag, StatCard } from "@/components/dashboard/StatCard";
import { PageTour, type TourStep } from "@/components/learn/PageTour";
import { LINE_CHART_HEIGHT, LINE_CHART_PHONE_HEIGHT, STAT_CARD_HEIGHT } from "@/components/loading/blockHeights";
import { LoadBlock } from "@/components/loading/LoadBlock";
import { SentenceSkeleton, StatsSkeleton } from "@/components/loading/Skeletons";
import { StageTrace } from "@/components/loading/StageTrace";
import { StageProvider, type Stage } from "@/components/loading/Stages";
import { PageHeader } from "@/components/shell/PageHeader";
import { AmountSelect } from "@/components/ui/AmountSelect";
import { LinkSelect } from "@/components/ui/LinkSelect";
import { SearchSelect } from "@/components/ui/SearchSelect";
import { niceTicks } from "@/lib/chartScale";
import { formatAmount, formatDate, formatPercent, formatUsd } from "@/lib/format";
import { stretchOutcomes, yearlyRate, type Stretch } from "@/lib/stretches";
import { getGrowthHistory, getGrowthOptions, type GrowthOption } from "@/server/earn/growth";

export const metadata: Metadata = { title: "Grow" };

const STAGES: Stage[] = [{ id: "history", label: "Price history", source: "CoinGecko price charts" }];

/** `stretch` is the length as it reads before a noun, as in "a 3-month stretch". */
const HOLDS = [
  { id: "30", days: 30, label: "1 month", stretch: "1-month" },
  { id: "91", days: 91, label: "3 months", stretch: "3-month" },
  { id: "182", days: 182, label: "6 months", stretch: "6-month" },
  { id: "365", days: 365, label: "1 year", stretch: "1-year" },
];
const DEFAULT_HOLD = HOLDS[1];

/** Amounts are in the option's own unit: SOL for staking tokens, dollars for yield-bearing dollars. */
const AMOUNTS = {
  SOL: { presets: [1, 10, 100], fallback: 10, min: 0.1, max: 1_000_000 },
  USD: { presets: [1_000, 10_000, 100_000], fallback: 10_000, min: 10, max: 10_000_000 },
};

const METHOD =
  "Every stretch in the daily price history, from one day's price to the price that many days later. Staking tokens are priced in SOL from their largest SOL pool, over up to two years, so the result is what staking added on top of just holding SOL. Yield-bearing dollars use CoinGecko's daily dollar price over their whole history. A single day's price that jumps and comes straight back is left out as a glitch. Swap fees are not counted. Past stretches do not promise future ones.";

const INFO = {
  latest: { about: "What your amount would be worth today if you had bought exactly that long ago.", method: METHOD },
  worst: { about: "The stretch that ended lowest, out of every real one in the price history.", method: METHOD },
  best: { about: "The stretch that ended highest, out of every real one in the price history.", method: METHOD },
  chart: { about: "Each point is one stretch: the day it started, and what your amount was worth when it ended.", method: METHOD },
} satisfies Record<string, Info>;

const TOUR: TourStep[] = [
  { target: "grow-controls", title: "Set up your what-if", text: "Tap the underlined words to choose an amount, a staking token or yield-bearing dollar, and how long you would hold it." },
  { target: "grow-latest", title: "If you had started then", text: "What your amount would be worth today if you had bought exactly that long ago." },
  { target: "grow-worst", title: "The worst it went", text: "Out of every real stretch of that length in the past, the one that ended lowest. Past results do not promise future ones." },
  { target: "grow-chart", title: "Every stretch at once", text: "Each point is one stretch, by the day it started. A flat, rising line means the yield came in steadily." },
];

/** The options load with the page, so its loader sizes the sentence with a typical option name instead. */
const SHAPE_OPTION: GrowthOption = { id: "", name: "Jito Staked SOL", coinId: "", mint: "", unit: "SOL" };

function readNumber(value: string | string[] | undefined, fallback: number, min: number, max: number): number {
  const number = Number(value);
  return typeof value === "string" && Number.isFinite(number) && number >= min && number <= max ? number : fallback;
}

const formatIn = (unit: GrowthOption["unit"], amount: number) => (unit === "SOL" ? `${formatAmount(amount)} SOL` : formatUsd(amount));

/** The what-if as one sentence. Changing the option to one in another unit drops the amount, which then starts at that unit's default. */
function GrowSentence({ options, option, amount, hold }: { options: GrowthOption[]; option: GrowthOption; amount: number; hold: (typeof HOLDS)[number] }) {
  const settings = { option: option.id, amount: String(amount), hold: hold.id };
  const href = (change: Partial<typeof settings>) => `/earn/grow?${new URLSearchParams({ ...settings, ...change })}`;
  const limits = AMOUNTS[option.unit];
  return (
    <PlannerSentence tour="grow-controls">
      If I put{" "}
      <AmountSelect
        label="Amount"
        display={formatIn(option.unit, amount)}
        presets={limits.presets.map((preset) => ({ label: formatIn(option.unit, preset), href: href({ amount: String(preset) }), active: preset === amount }))}
        field={{
          path: "/earn/grow",
          name: "amount",
          value: amount,
          min: limits.min,
          max: limits.max,
          prefix: option.unit === "USD" ? "$" : undefined,
          suffix: option.unit === "SOL" ? "SOL" : undefined,
          keep: { option: option.id, hold: hold.id },
        }}
      />{" "}
      into{" "}
      <SearchSelect
        label="Option"
        selected={option.id}
        options={options.map((entry) => ({
          id: entry.id,
          label: entry.name,
          href: entry.unit === option.unit ? href({ option: entry.id }) : `/earn/grow?${new URLSearchParams({ option: entry.id, hold: hold.id })}`,
        }))}
      />{" "}
      and held it for <LinkSelect label="Hold for" selected={hold.id} options={HOLDS.map((entry) => ({ id: entry.id, label: entry.label, href: href({ hold: entry.id }) }))} />
      , here is how it went every time before.
    </PlannerSentence>
  );
}

async function Grow({ searchParams }: Pick<PageProps<"/earn/grow">, "searchParams">) {
  const query = await searchParams;
  const options = await getGrowthOptions();
  if (!options.length) {
    return (
      <>
        <PageHeader title="Grow" />
        <EmptyState icon="TrendingUpBulk">No staking token or yield-bearing dollar is listed right now</EmptyState>
      </>
    );
  }
  const option = options.find((entry) => entry.id === query.option) ?? options[0];
  const hold = HOLDS.find((entry) => entry.id === query.hold) ?? DEFAULT_HOLD;
  const limits = AMOUNTS[option.unit];
  const amount = readNumber(query.amount, limits.fallback, limits.min, limits.max);
  const money = (stretch: Stretch) => formatIn(option.unit, amount * (1 + stretch.growth));
  const span = (stretch: Stretch) => `${formatDate(stretch.start)} to ${formatDate(stretch.end)}`;
  const outcomes = getGrowthHistory(option).then((points) => stretchOutcomes(points, hold.days));
  const tooShort = `Its price history is shorter than one ${hold.stretch} stretch so far.`;

  return (
    <StageProvider key={`${option.id}:${amount}:${hold.id}`} stages={STAGES}>
      <PageHeader title="Grow">
        <StageTrace />
      </PageHeader>
      <PageTour id="grow" steps={TOUR} />
      <GrowSentence options={options} option={option} amount={amount} hold={hold} />
      <div className={grid.stats}>
        <LoadBlock stage="history" height={STAT_CARD_HEIGHT} load={outcomes}>
          {(found) => (
            <StatCard
              icon="Clock"
              title={`Started ${hold.label} ago`}
              tour="grow-latest"
              info={INFO.latest}
              value={found ? money(found.latest) : undefined}
              tag={found ? changeTag(found.latest.growth * 100) : undefined}
              empty="Not enough history"
              sentence={
                found
                  ? `Bought on ${formatDate(found.latest.start)}. Half of all ${found.stretches.length} ${hold.stretch} stretches ended at ${money(found.middle)} or more.`
                  : tooShort
              }
            />
          )}
        </LoadBlock>
        <LoadBlock waitsFor="history" height={STAT_CARD_HEIGHT} load={outcomes}>
          {(found) => (
            <StatCard
              icon="TrendingDownBulk"
              title="Worst stretch"
              tour="grow-worst"
              info={INFO.worst}
              value={found ? money(found.lowest) : undefined}
              tag={found ? changeTag(found.lowest.growth * 100) : undefined}
              empty="Not enough history"
              sentence={found ? `${span(found.lowest)}, about ${formatPercent(yearlyRate(found.lowest.growth, hold.days))} a year.` : tooShort}
            />
          )}
        </LoadBlock>
        <LoadBlock waitsFor="history" height={STAT_CARD_HEIGHT} load={outcomes}>
          {(found) => (
            <StatCard
              icon="TrendingUpBulk"
              title="Best stretch"
              info={INFO.best}
              value={found ? money(found.highest) : undefined}
              tag={found ? changeTag(found.highest.growth * 100) : undefined}
              empty="Not enough history"
              sentence={found ? `${span(found.highest)}, about ${formatPercent(yearlyRate(found.highest.growth, hold.days))} a year.` : tooShort}
            />
          )}
        </LoadBlock>
      </div>
      <Panel icon="ChartLineBulk" title={`Every ${hold.stretch} stretch`} info={INFO.chart} tour="grow-chart">
        <LoadBlock waitsFor="history" height={LINE_CHART_HEIGHT} phoneHeight={LINE_CHART_PHONE_HEIGHT} load={outcomes}>
          {(found) => {
            if (!found || found.stretches.length < 2) return <EmptyState icon="ChartLineBulk">{tooShort}</EmptyState>;
            const values = found.stretches.map((stretch) => amount * (1 + stretch.growth));
            const label = (value: number) => formatIn(option.unit, value);
            return (
              <LineChart
                description={`What ${formatIn(option.unit, amount)} in ${option.name} was worth after ${hold.label}, by the day each stretch started`}
                unit={option.unit === "SOL" ? "SOL" : undefined}
                points={found.stretches.map((stretch, index) => ({ time: stretch.start, value: values[index] }))}
                ticks={niceTicks(Math.min(...values), Math.max(...values)).map((value) => ({ value, label: label(value) }))}
              />
            );
          }}
        </LoadBlock>
      </Panel>
    </StageProvider>
  );
}

export default function GrowPage({ searchParams }: PageProps<"/earn/grow">) {
  return (
    <Suspense
      fallback={
        <StageProvider stages={STAGES}>
          <PageHeader title="Grow">
            <StageTrace />
          </PageHeader>
          <SentenceSkeleton sentence={<GrowSentence options={[SHAPE_OPTION]} option={SHAPE_OPTION} amount={AMOUNTS.SOL.fallback} hold={DEFAULT_HOLD} />} />
          <StatsSkeleton />
        </StageProvider>
      }
    >
      <Grow searchParams={searchParams} />
    </Suspense>
  );
}
