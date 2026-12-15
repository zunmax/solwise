import { BarChart } from "@/components/charts/BarChart";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { formatDay } from "@/lib/format";
import { SENTIMENT, sentimentOf } from "./sentiment";

const TICKS = [0, 25, 50, 75, 100].map((value) => ({ value, label: String(value) }));

/** CoinGecko's Fear & Greed index, one bar a day, each with its mood in the tooltip. `fill` grows it to its panel. */
export function FearGreedChart({ points, fill = false }: { points: { time: number; value: number }[]; fill?: boolean }) {
  if (!points.length) return <EmptyState icon="ChartCapsule">No Fear &amp; Greed history yet</EmptyState>;
  return (
    <BarChart
      description="Daily CoinGecko Fear and Greed index over the last 30 days"
      labelEvery={5}
      fill={fill}
      ticks={TICKS}
      bars={points.map((point) => ({
        id: String(point.time),
        label: formatDay(point.time),
        value: point.value,
        tooltip: { title: String(point.value), lines: [SENTIMENT[sentimentOf(point.value)].label] },
      }))}
    />
  );
}
