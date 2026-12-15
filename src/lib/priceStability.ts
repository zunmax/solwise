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

/** The furthest the price fell below its expected price in the window, in percent; null with too few points. With `peg`
the expected price is that fixed value, such as $1. Otherwise it is the token's own trend, which rises with its yield; a
falling trend is held at its starting level, because a token that earns should not lose value, so a slow slide counts. */
export function worstFallBelowExpected(points: PricePoint[], peg?: number): number | null {
  const clean = despike(points);
  if (peg !== undefined) return clean.length ? Math.max(0, ...clean.map((point) => (1 - point.price / peg) * 100)) : null;
  const trend = fitLogTrend(clean);
  if (!trend) return null;
  const start = trend.trendAt(clean[0].time);
  const expectedAt = (time: number) => (trend.slopePerDay < 0 ? start : trend.trendAt(time));
  return Math.max(0, ...clean.map((point) => (1 - point.price / expectedAt(point.time)) * 100));
}
