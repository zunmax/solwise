import type { PricePoint } from "./annualYield";

/**
 * How far the collateral's value can fall against the debt before health reaches 1, the line below which the loan can
 * be liquidated, as a fraction: health 2 gives 0.5. Health already counts the liquidation threshold, so with the debt's
 * value fixed a fall to 1/health of today's collateral value brings health to exactly 1. */
export function fallBeforeLiquidation(health: number): number {
  if (!Number.isFinite(health)) return 1;
  return health <= 1 ? 0 : 1 - 1 / health;
}

/** How far the debt's value can rise against the collateral before liquidation: health 2 gives 1, a doubling. */
export function riseBeforeLiquidation(health: number): number {
  if (!Number.isFinite(health)) return Infinity;
  return Math.max(0, health - 1);
}

/** Health after the collateral loses `fall` of its value (0.2 is 20%) while the debt stays the same. */
export const healthAfterFall = (health: number, fall: number) => health * (1 - fall);

/** Health after the debt gains `rise` of its value (0.2 is 20%) while the collateral stays the same. */
export const healthAfterRise = (health: number, rise: number) => health / (1 + rise);

/**
 * The worst move within `days` days in a daily history: for every day, how far the price got from that day's price
 * at its lowest ("fall") or highest ("rise") over the following `days` days, as a fraction. Null when the history is
 * shorter than that. */
export function worstMove(points: PricePoint[], days: number, direction: "fall" | "rise"): number | null {
  if (points.length <= days) return null;
  let worst = 0;
  for (let start = 0; start + days < points.length; start += 1) {
    const from = points[start].price;
    if (from <= 0) continue;
    for (let step = 1; step <= days; step += 1) {
      const move = direction === "fall" ? 1 - points[start + step].price / from : points[start + step].price / from - 1;
      if (move > worst) worst = move;
    }
  }
  return worst;
}
