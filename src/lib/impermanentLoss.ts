import { DAYS_PER_YEAR } from "./units";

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

/**
 * The same loss in dollars for a position worth `depositUsd` at entry. The fraction is taken of what holding the starting
 * tokens would be worth after the move, not of the deposit, so a rise in price gives a larger loss than the deposit alone. */
export function impermanentLossUsd(depositUsd: number, priceRatio: number, range: RangeWidth): number {
  const { low, high } = bounds(range);
  const start = amountsAt(1, low, high);
  const heldUsd = (depositUsd * (start.base * priceRatio + start.quote)) / (start.base + start.quote);
  return heldUsd * impermanentLoss(priceRatio, range);
}

/** Fewer daily closes than this give too rough a variance to quote. */
const MIN_CLOSES = 14;

/**
 * The expected yearly impermanent loss of a full-range position, in percent, from daily closes of the pair's price
 * ratio: for small moves the loss is (ln ratio)² / 8, so its expectation over a year is the yearly variance of daily
 * log returns divided by 8. Null with too few closes. */
export function expectedYearlyLoss(closes: number[]): number | null {
  const returns = closes.slice(1).flatMap((close, index) => (close > 0 && closes[index] > 0 ? [Math.log(close / closes[index])] : []));
  if (returns.length + 1 < MIN_CLOSES) return null;
  const mean = returns.reduce((sum, value) => sum + value, 0) / returns.length;
  const variance = returns.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (returns.length - 1);
  return ((variance * DAYS_PER_YEAR) / 8) * 100;
}

/** A concentrated position earns fees only while the price stays inside its range. */
export function isInRange(priceRatio: number, range: RangeWidth): boolean {
  const { low, high } = bounds(range);
  return priceRatio >= low && priceRatio <= high;
}
