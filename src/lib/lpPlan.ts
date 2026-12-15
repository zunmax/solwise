import { impermanentLossUsd, isInRange, type RangeWidth } from "./impermanentLoss";

export type PlanPool = {
  address: string;
  shape: "constant-product" | "concentrated" | null;
  feeRate: number | null;
  lpShare: number | null;
  reserveUsd: number;
  dailyVolumesUsd: number[];
};

export type PoolOutcome = {
  avgDailyVolumeUsd: number;
  /** Fees paid to all liquidity providers over the window, as a share of the pool's current reserve. */
  poolFeeYield: number | null;
  /** Days the closing price stayed inside the range. Null for full-range pools, which are always in range. */
  daysInRange: number | null;
  feesUsd: number | null;
  impermanentLossUsd: number;
  netUsd: number | null;
};

/**
 * Replays the last window of daily closes for a deposit made at the first close. A full-range pool earns the
 * pool-average fee yield every day. A concentrated position earns it only on days that close inside its range, which
 * assumes the range is about as wide as the pool's typical position: a narrower one earns more per day in range and
 * loses more once the price leaves it. The pool's spread of ranges is not public, so it cannot be measured. */
export function planPosition(pool: PlanPool, closes: number[], depositUsd: number, rangePercent: number): PoolOutcome {
  const range: RangeWidth = pool.shape === "concentrated" ? rangePercent / 100 : null;
  const days = pool.dailyVolumesUsd.length;
  const avgDailyVolumeUsd = days ? pool.dailyVolumesUsd.reduce((sum, volume) => sum + volume, 0) / days : 0;
  const entry = closes[0];
  const ratios = closes.map((close) => close / entry);
  const daysInRange = range === null ? null : ratios.filter((ratio) => isInRange(ratio, range)).length;
  const lossUsd = impermanentLossUsd(depositUsd, ratios[ratios.length - 1], range);

  if (pool.feeRate === null || pool.lpShare === null || pool.reserveUsd <= 0) {
    return { avgDailyVolumeUsd, poolFeeYield: null, daysInRange, feesUsd: null, impermanentLossUsd: lossUsd, netUsd: null };
  }
  const poolFeeYield = (avgDailyVolumeUsd * pool.feeRate * pool.lpShare * days) / pool.reserveUsd;
  const activeShare = daysInRange === null ? 1 : daysInRange / ratios.length;
  /** The deposit joins the pool, so it takes deposit ÷ (reserve + deposit) of the fees, never more than the pool paid. */
  const poolShare = depositUsd / (pool.reserveUsd + depositUsd);
  const feesUsd = pool.reserveUsd * poolFeeYield * poolShare * activeShare;
  return { avgDailyVolumeUsd, poolFeeYield, daysInRange, feesUsd, impermanentLossUsd: lossUsd, netUsd: feesUsd + lossUsd };
}
