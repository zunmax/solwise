import "server-only";

import { coingeckoApiKey } from "@/server/config";
import { readJson, type ReadOptions } from "@/server/http";

const BASE_URL = "https://pro-api.coingecko.com/api/v3";

/** CoinGecko's onchain data sends numbers as strings; a missing or empty one is unknown, never zero. */
export const numberOrNull = (text: string | null | undefined) => (text == null || text === "" ? null : Number(text));

/**
 * CoinGecko ignores unknown query parameters without an error, so a misspelled filter returns unfiltered results. Its
 * 429 means the plan's per-minute call limit is used up until the minute resets, so a 429 is not retried. */
export function coingecko<T>(
  path: string,
  query: Record<string, string | number | boolean> = {},
  timing: Pick<ReadOptions, "timeoutMs" | "retryTimeouts"> = {},
): Promise<T> {
  const url = new URL(BASE_URL + path);
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
  return readJson<T>("CoinGecko", url, { headers: { "x-cg-pro-api-key": coingeckoApiKey() } }, { ...timing, retryRateLimited: false });
}
