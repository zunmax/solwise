import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/** Daily USD prices, oldest first. The last point of `market_chart` is the live price, off the daily grid, so it is dropped. */
export async function getDailyPrices(coinId: string, days: number): Promise<{ time: number; price: number }[]> {
  "use cache";
  cacheLife("history");

  const { prices } = await coingecko<{ prices: [number, number][] }>(`/coins/${encodeURIComponent(coinId)}/market_chart`, {
    vs_currency: "usd",
    days,
    interval: "daily",
  });
  return prices.slice(0, -1).map(([time, price]) => ({ time, price }));
}
