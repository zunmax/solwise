const DAY_MS = 86_400_000;
const DAYS_PER_YEAR = 365;

/** Lending protocols accrue interest every slot, so a yearly rate (APR) compounds continuously. Both in percent. */
export const aprToApy = (aprPercent: number) => (Math.exp(aprPercent / 100) - 1) * 100;

export type FittedYield = {
  /** Percent a year, compounded. */
  apy: number;
  /** Typical daily distance of the price from the fitted line, in basis points. Large values mean the yield is unreliable. */
  noiseBp: number;
};

/** Past this typical daily noise, a thin or mispriced market hides the yield, which is only a few basis points a day. */
export const MAX_NOISE_BP = 10;

export const isSteady = (fitted: FittedYield) => fitted.noiseBp <= MAX_NOISE_BP;

/** A yield that can be shown: steady, and from a price that rises. Tokens that pay out extra tokens keep a flat price. */
export const isReliable = (fitted: FittedYield | null): fitted is FittedYield => fitted !== null && isSteady(fitted) && fitted.apy > 0;

/**
 * Fits a straight line through the logarithm of a price that grows by itself (a staking or yield token), so one noisy
 * day barely moves the result. `points` are daily, oldest first; returns null with fewer than two points. */
export function fitAnnualYield(points: { time: number; price: number }[]): FittedYield | null {
  const usable = points.filter((point) => point.price > 0);
  if (usable.length < 2) return null;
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
  const squaredResiduals = xs.map((x, index) => (ys[index] - (meanY + slopePerDay * (x - meanX))) ** 2);
  return {
    apy: (Math.exp(slopePerDay * DAYS_PER_YEAR) - 1) * 100,
    noiseBp: Math.sqrt(squaredResiduals.reduce((sum, value) => sum + value, 0) / squaredResiduals.length) * 1e4,
  };
}
