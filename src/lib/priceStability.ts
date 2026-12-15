import { fitLogTrend, type PricePoint } from "./annualYield";
import { median } from "./median";

/** Days on each side compared with a point when looking for a bad tick. */
const SPIKE_WINDOW = 3;
/** A daily price this far from the median of its neighbours is a bad tick, not a real move. */
const SPIKE_LIMIT = 0.02;

/** Replaces one-day outliers with the median of the days around them: CoinGecko's daily history has bad ticks (INF/SOL
1.457 → 1.243 → 1.456) that would read as a crash, while a lasting move keeps its neighbours with it. The first and last
`SPIKE_WINDOW` days lack neighbours on one side and are kept, so a fall on the latest day stays visible. */
function despike(points: PricePoint[]): PricePoint[] {
  return points.map((point, index) => {
    if (index < SPIKE_WINDOW || index >= points.length - SPIKE_WINDOW) return point;
    const neighbours = [...points.slice(index - SPIKE_WINDOW, index), ...points.slice(index + 1, index + 1 + SPIKE_WINDOW)].map(
      (entry) => entry.price,
    );
    const middle = median(neighbours)!;
    return Math.abs(point.price / middle - 1) > SPIKE_LIMIT ? { ...point, price: middle } : point;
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
