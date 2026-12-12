/**
 * Price range of a liquidity position as fractions around its entry price, such as 0.1 for ±10%.
 * Null is the full range of a constant-product pool. */
export type RangeWidth = number | null;

/** Token amounts per unit of liquidity at `price`, for a position over [low, high]. Entry price is 1. */
function amountsAt(price: number, low: number, high: number): { base: number; quote: number } {
  const clamped = Math.min(Math.max(price, low), high);
  return {
    base: high === Infinity ? 1 / Math.sqrt(clamped) : 1 / Math.sqrt(clamped) - 1 / Math.sqrt(high),
    quote: Math.sqrt(clamped) - Math.sqrt(low),
  };
}

function bounds(range: RangeWidth): { low: number; high: number } {
  return range === null ? { low: 0, high: Infinity } : { low: 1 - range, high: 1 + range };
}

/**
 * The position's value against simply holding the tokens it started with, as a fraction (−0.019 is a 1.9% loss),
 * after the price moves by `priceRatio` (end price over entry price). Fees are not included. */
export function impermanentLoss(priceRatio: number, range: RangeWidth): number {
  const { low, high } = bounds(range);
  const start = amountsAt(1, low, high);
  const end = amountsAt(priceRatio, low, high);
  const held = start.base * priceRatio + start.quote;
  return (end.base * priceRatio + end.quote) / held - 1;
}

/** A concentrated position earns fees only while the price stays inside its range. */
export function isInRange(priceRatio: number, range: RangeWidth): boolean {
  const { low, high } = bounds(range);
  return priceRatio >= low && priceRatio <= high;
}
