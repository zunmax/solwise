import type { PricePoint } from "./annualYield";
import { DAY_MS, DAYS_PER_YEAR } from "./units";

/** One real stretch of history: bought at `start`, held for the chosen days, and what the price did. */
export type Stretch = { start: number; end: number; growth: number };

type StretchOutcomes = {
  /** Every stretch, oldest start first. */
  stretches: Stretch[];
  lowest: Stretch;
  middle: Stretch;
  highest: Stretch;
  /** The stretch that ends on the last day: what holding for those days up to now did. */
  latest: Stretch;
};

/**
 * Every `days`-long stretch in a daily price history, each from one day's price to the price `days` later, as a growth
 * (0.02 is +2%). Days without a price are skipped rather than filled. Null when the history is shorter than one stretch.
 * The middle stretch is the median: half the stretches did no better. */
export function stretchOutcomes(points: PricePoint[], days: number): StretchOutcomes | null {
  const byDay = new Map(points.map((point) => [Math.round(point.time / DAY_MS), point]));
  const stretches: Stretch[] = [];
  for (const point of points) {
    const later = byDay.get(Math.round(point.time / DAY_MS) + days);
    if (later && point.price > 0) stretches.push({ start: point.time, end: later.time, growth: later.price / point.price - 1 });
  }
  if (!stretches.length) return null;
  const ranked = [...stretches].sort((a, b) => a.growth - b.growth);
  return {
    stretches,
    lowest: ranked[0],
    middle: ranked[Math.floor((ranked.length - 1) / 2)],
    highest: ranked[ranked.length - 1],
    latest: stretches[stretches.length - 1],
  };
}

/** A day's price this far from both neighbours, in the same direction, is a jump that came straight back. */
const SPIKE = 0.02;
/** A spike counts only when the days before and after it agree within this, so a real step up or down is kept. */
const NEIGHBOURS_AGREE = 0.005;

/**
 * The history without one-day glitches: a single day's price that jumps and returns the next day. Price feeds show
 * these when one exchange or pool prints a stray trade; nobody could have bought or sold at them. */
export function withoutSpikes(points: PricePoint[]): PricePoint[] {
  return points.filter((point, index) => {
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before || !after) return true;
    const up = point.price / before.price - 1;
    const back = point.price / after.price - 1;
    return !(Math.sign(up) === Math.sign(back) && Math.abs(up) > SPIKE && Math.abs(back) > SPIKE && Math.abs(after.price / before.price - 1) < NEIGHBOURS_AGREE);
  });
}

/** A growth over `days` as a yearly rate, compounding: 1% over 73 days is about 5.1% a year. */
export const yearlyRate = (growth: number, days: number) => (Math.pow(1 + growth, DAYS_PER_YEAR / days) - 1) * 100;
