import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

const MAX_AGE_SECONDS = 15 * 60;
const IDS_PER_REQUEST = 100;

export type CoinPrice = { usd: number; change24h: number | null };

type SimplePrice = Record<string, { usd?: number; usd_24h_change?: number | null; last_updated_at?: number }>;

/** Returns prices updated in the last 15 minutes. CoinGecko also returns prices that are weeks old; those ids are left out. */
export async function getFreshPrices(coinIds: string[]): Promise<Record<string, CoinPrice>> {
  "use cache";
  cacheLife("prices");

  const ids = [...new Set(coinIds)].sort();
  const batches = Array.from({ length: Math.ceil(ids.length / IDS_PER_REQUEST) }, (_, index) =>
    ids.slice(index * IDS_PER_REQUEST, (index + 1) * IDS_PER_REQUEST),
  );
  const responses = await Promise.all(
    batches.map((batch) =>
      coingecko<SimplePrice>("/simple/price", {
        ids: batch.join(","),
        vs_currencies: "usd",
        include_24hr_change: true,
        include_last_updated_at: true,
      }),
    ),
  );

  const oldestAccepted = Date.now() / 1000 - MAX_AGE_SECONDS;
  const prices: Record<string, CoinPrice> = {};
  for (const [id, price] of responses.flatMap((response) => Object.entries(response))) {
    if (price.usd === undefined || (price.last_updated_at ?? 0) < oldestAccepted) continue;
    prices[id] = { usd: price.usd, change24h: price.usd_24h_change ?? null };
  }
  return prices;
}
