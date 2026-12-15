import "server-only";

import { FUNDING_PERIOD_HOURS, HOURS_PER_YEAR } from "@/lib/fundingCoins";
import type { PerpTicker } from "./perps";

export type FundingRow = {
  key: string;
  venue: string;
  symbol: string;
  intervalHours: number;
  /** Percent per the symbol's own interval, as the venue charges it. */
  ratePerInterval: number;
  /** Percent over the shared comparison period. */
  ratePerPeriod: number;
  /** Yearly rate in percent if funding stayed where it is. */
  apr: number;
  basisPercent: number | null;
  openInterestUsd: number | null;
  volume24hUsd: number | null;
};

/** Every market whose funding interval is confirmed, with its rate on one shared period and over a year; largest open interest first. */
export function fundingRows(tickers: PerpTicker[], intervals: Record<string, number>): FundingRow[] {
  return tickers
    .flatMap((ticker) => {
      const key = `${ticker.exchangeId}:${ticker.symbol}`;
      const hours = intervals[key];
      if (!hours) return [];
      return [
        {
          key,
          venue: ticker.venue,
          symbol: ticker.symbol,
          intervalHours: hours,
          ratePerInterval: ticker.fundingRate,
          ratePerPeriod: (ticker.fundingRate * FUNDING_PERIOD_HOURS) / hours,
          apr: (ticker.fundingRate * HOURS_PER_YEAR) / hours,
          basisPercent: ticker.basisPercent,
          openInterestUsd: ticker.openInterestUsd,
          volume24hUsd: ticker.volume24hUsd,
        },
      ];
    })
    .sort((a, b) => (b.openInterestUsd ?? -1) - (a.openInterestUsd ?? -1));
}

/** The average rate per shared period across one or more markets, weighted by each market's open interest; a market
reporting none adds no weight. When no market reports any, each counts the same, so the average is never a false zero. */
export function weightedFundingRate(rows: FundingRow[]): number {
  const weight = rows.reduce((sum, row) => sum + (row.openInterestUsd ?? 0), 0);
  if (weight) return rows.reduce((sum, row) => sum + row.ratePerPeriod * (row.openInterestUsd ?? 0), 0) / weight;
  return rows.reduce((sum, row) => sum + row.ratePerPeriod, 0) / rows.length;
}
