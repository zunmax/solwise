import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/**
 * Daily prices in USD, or in SOL for tokens valued in SOL, oldest first. The last point of `market_chart` is the live
 * price, off the daily grid, so it is dropped. `"max"` returns the coin's whole history. */
export async function getDailyPrices(
  coinId: string,
  days: number | "max",
  currency: "usd" | "sol" = "usd",
): Promise<{ time: number; price: number }[]> {
  "use cache";
  cacheLife("history");

  const { prices } = await coingecko<{ prices: [number, number][] }>(`/coins/${encodeURIComponent(coinId)}/market_chart`, {
    vs_currency: currency,
    days,
    interval: "daily",
  });
  return prices.slice(0, -1).map(([time, price]) => ({ time, price }));
}

const DAY_MS = 86_400_000;

/** Days since CoinGecko's price history for the coin begins: how long the token has traded. */
export async function getTradingDays(coinId: string): Promise<number | null> {
  "use cache";
  cacheLife("listings");

  const { prices } = await coingecko<{ prices: [number, number][] }>(`/coins/${encodeURIComponent(coinId)}/market_chart`, {
    vs_currency: "usd",
    days: "max",
    interval: "daily",
  });
  return prices.length ? (Date.now() - prices[0][0]) / DAY_MS : null;
}
