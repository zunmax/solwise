const DAY_MS = 86_400_000;
const DAYS_PER_YEAR = 365;

/** Lending protocols accrue interest every slot, so a yearly rate (APR) compounds continuously. Both in percent. */
export const aprToApy = (aprPercent: number) => (Math.exp(aprPercent / 100) - 1) * 100;

export type FittedYield = {
  /** Percent a year, compounded. */
  apy: number;
  /** Standard error of the yearly rate, in percentage points: how far the fit could be off from price noise alone. */
  uncertainty: number;
};

/** Above this, the price is too noisy for its yield to be read. A 90-day fit of a clean price is within about 0.1 points. */
export const MAX_UNCERTAINTY = 0.25;

export const isSteady = (fitted: FittedYield) => fitted.uncertainty <= MAX_UNCERTAINTY;

/** A yield that can be shown: steady, and from a price that rises. Tokens that pay out extra tokens keep a flat price. */
export const isReliable = (fitted: FittedYield | null): fitted is FittedYield => fitted !== null && isSteady(fitted) && fitted.apy > 0;

/**
 * Fits a straight line through the logarithm of a price that grows by itself (a staking or yield token), so one noisy
 * day barely moves the result. `points` are daily, oldest first; returns null with fewer than three points. */
export function fitAnnualYield(points: { time: number; price: number }[]): FittedYield | null {
  const usable = points.filter((point) => point.price > 0);
  if (usable.length < 3) return null;
  const xs = usable.map((point) => point.time / DAY_MS);
  const ys = usable.map((point) => Math.log(point.price));
  const meanX = xs.reduce((sum, x) => sum + x, 0) / xs.length;
  const meanY = ys.reduce((sum, y) => sum + y, 0) / ys.length;
  let covariance = 0;
  let variance = 0;
  xs.forEach((x, index) => {
    covariance += (x - meanX) * (ys[index] - meanY);
    variance += (x - meanX) ** 2;
  });
  const slopePerDay = covariance / variance;
  const squaredResiduals = xs.reduce((sum, x, index) => sum + (ys[index] - (meanY + slopePerDay * (x - meanX))) ** 2, 0);
  /** Two degrees of freedom go to the line's level and slope. */
  const slopeError = Math.sqrt(squaredResiduals / (usable.length - 2) / variance);
  return {
    apy: (Math.exp(slopePerDay * DAYS_PER_YEAR) - 1) * 100,
    uncertainty: slopeError * DAYS_PER_YEAR * 100,
  };
}
