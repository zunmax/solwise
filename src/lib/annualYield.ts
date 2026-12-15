import { DAY_MS, DAYS_PER_YEAR } from "./units";

/** Lending protocols accrue interest every slot, so a yearly rate (APR) compounds continuously. Both in percent. */
export const aprToApy = (aprPercent: number) => (Math.exp(aprPercent / 100) - 1) * 100;

export type PricePoint = { time: number; price: number };

/** A straight line through the logarithm of a price: `trendAt(time)` is the price the line expects at that time. */
type LogTrend = { slopePerDay: number; slopeError: number; trendAt: (time: number) => number };

/** Least-squares line through log price against days; null with fewer than three positive prices. */
export function fitLogTrend(points: PricePoint[]): LogTrend | null {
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
  return {
    slopePerDay,
    /** Two degrees of freedom go to the line's level and slope. */
    slopeError: Math.sqrt(squaredResiduals / (usable.length - 2) / variance),
    trendAt: (time) => Math.exp(meanY + slopePerDay * (time / DAY_MS - meanX)),
  };
}

export type FittedYield = {
  /** Percent a year, compounded. */
  apy: number;
  /** Standard error of the yearly rate, in percentage points: how far the fit could be off from price noise alone. */
  uncertainty: number;
};

/** Above this, the price is too noisy for its yield to be read. A 90-day fit of a clean price is within about 0.1 points. */
const MAX_UNCERTAINTY = 0.25;

const isSteady =(fitted: FittedYield) => fitted.uncertainty <= MAX_UNCERTAINTY;

/** A yield that can be shown: steady, and from a price that rises. Tokens that pay out extra tokens keep a flat price. */
export const isReliable = (fitted: FittedYield | null): fitted is FittedYield => fitted !== null && isSteady(fitted) && fitted.apy > 0;

/** `basis` when the yield can be shown; otherwise why not: too little history, a price too noisy to read, or one that
does not rise because yield is paid as extra tokens. Each stays short, because the finder shows it on one line. */
export function measuredBasis(measured: FittedYield | null, basis: string): string {
  if (isReliable(measured)) return basis;
  if (!measured) return "Too little price history";
  return isSteady(measured) ? "Paid as extra tokens" : "Price too noisy to read";
}

/** The yearly growth of a price that grows by itself (a staking or yield token), from a line fitted through its
logarithm, so one noisy day barely moves the result. `points` are daily, oldest first. */
export function fitAnnualYield(points: PricePoint[]): FittedYield | null {
  const trend = fitLogTrend(points);
  if (!trend) return null;
  return {
    apy: (Math.exp(trend.slopePerDay * DAYS_PER_YEAR) - 1) * 100,
    uncertainty: trend.slopeError * DAYS_PER_YEAR * 100,
  };
}
