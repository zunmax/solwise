import { fitLogTrend, type PricePoint } from "./annualYield";

/** Days on each side compared with a point when looking for a bad tick. */
const SPIKE_WINDOW = 3;
/** A daily price this far from the median of its neighbours is a bad tick, not a real move. */
const SPIKE_LIMIT = 0.02;

const medianOf = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

/**
 * Replaces one-day outliers with the median of the days around them. CoinGecko's daily history holds bad ticks
 * (INF/SOL 1.457 → 1.243 → 1.456 over three days), which would otherwise read as a crash. A move that lasts is kept,
 * because its neighbours move with it. The first and last days lack neighbours on one side, so they are kept as they
 * are: a fall on the latest day is real news, not a tick to smooth away. */
export function despike(points: PricePoint[]): PricePoint[] {
  return points.map((point, index) => {
    if (index < SPIKE_WINDOW || index >= points.length - SPIKE_WINDOW) return point;
    const neighbours = [...points.slice(index - SPIKE_WINDOW, index), ...points.slice(index + 1, index + 1 + SPIKE_WINDOW)].map(
      (entry) => entry.price,
    );
    const median = medianOf(neighbours);
    return Math.abs(point.price / median - 1) > SPIKE_LIMIT ? { ...point, price: median } : point;
  });
}

/**
 * The furthest the price fell below its own trend in the window, in percent. For a dollar token the trend is flat at
 * its peg; for a yield token it rises with the yield, so the measure catches a depeg either way. Null with too few points. */
export function worstGapBelowTrend(points: PricePoint[]): number | null {
  const clean = despike(points);
  const trend = fitLogTrend(clean);
  if (!trend) return null;
  return Math.max(0, ...clean.map((point) => (1 - point.price / trend.trendAt(point.time)) * 100));
}
