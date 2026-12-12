/**
 * Collateral ratio zones from Hylo's documentation. Below the neutral zone the protocol sells collateral for USDC
 * against the Earn Pool; below 100% xASSETs are worth nothing and the Earn Pool burns hyUSD to cover the gap. */
export const HYLO_ZONES = [
  { min: 1.65, label: "Buying collateral", tone: "good" },
  { min: 1.35, label: "Neutral", tone: "good" },
  { min: 1.2, label: "Selling collateral", tone: "warn" },
  { min: 1.0, label: "Selling hard", tone: "bad" },
  { min: 0, label: "Under 100%", tone: "bad" },
] as const;

/** Where selling starts, and where hyUSD stops being fully backed. */
export const SELL_RATIO = 1.35;
export const FULL_BACKING_RATIO = 1;

export type PoolHealth = {
  tvlUsd: number;
  /** Collateral value ÷ hyUSD issued against it. */
  collateralRatio: number;
  zone: (typeof HYLO_ZONES)[number];
  /** Dollars of collateral behind one xASSET: what is left after hyUSD, shared among xASSET holders. */
  xNavUsd: number;
  /** How much the xASSET moves for each 1% move in the collateral price. */
  leverage: number | null;
  /** Fall in the collateral price, in percent, before selling starts and before hyUSD is under-backed. */
  dropToSell: number;
  dropToUnderBacked: number;
};

export function poolHealth(pool: { collateralAmount: number; collateralPriceUsd: number; hyUsd: number; xSupply: number }): PoolHealth | null {
  if (pool.hyUsd <= 0) return null;
  const tvlUsd = pool.collateralAmount * pool.collateralPriceUsd;
  const collateralRatio = tvlUsd / pool.hyUsd;
  const equity = Math.max(tvlUsd - pool.hyUsd, 0);
  return {
    tvlUsd,
    collateralRatio,
    zone: HYLO_ZONES.find((zone) => collateralRatio >= zone.min) ?? HYLO_ZONES[HYLO_ZONES.length - 1],
    xNavUsd: pool.xSupply > 0 ? equity / pool.xSupply : 0,
    leverage: equity > 0 ? tvlUsd / equity : null,
    dropToSell: Math.max(0, (1 - SELL_RATIO / collateralRatio) * 100),
    dropToUnderBacked: Math.max(0, (1 - FULL_BACKING_RATIO / collateralRatio) * 100),
  };
}
