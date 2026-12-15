import "server-only";

import { cacheLife } from "next/cache";
import { chunk } from "@/lib/chunk";
import { coingecko } from "./client";

const MAX_AGE_SECONDS = 15 * 60;
const IDS_PER_REQUEST = 100;

type CoinPrice = { usd: number; change24h: number | null };

type SimplePrice = Record<string, { usd?: number; usd_24h_change?: number | null; last_updated_at?: number }>;

/** Returns prices updated in the last 15 minutes. CoinGecko also returns prices that are weeks old; those ids are left out. */
export async function getFreshPrices(coinIds: string[]): Promise<Record<string, CoinPrice>> {
  return readFreshPrices([...new Set(coinIds)].sort());
}

/** Cached by its argument, so callers pass the ids sorted and unique: the same set in another order reuses the entry. */
async function readFreshPrices(ids: string[]): Promise<Record<string, CoinPrice>> {
  "use cache";
  cacheLife("prices");

  const batches = chunk(ids, IDS_PER_REQUEST);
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
