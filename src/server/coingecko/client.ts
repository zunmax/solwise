import "server-only";

import { coingeckoApiKey } from "@/server/config";
import { readJson, type ReadOptions } from "@/server/http";

const BASE_URL = "https://pro-api.coingecko.com/api/v3";

/** CoinGecko's onchain data sends numbers as strings; a missing or empty one is unknown, never zero. */
export const numberOrNull = (text: string | null | undefined) => (text == null || text === "" ? null : Number(text));

/** Only logos on CoinGecko's own image host are allowed by the app's image settings; others show a plain mark. */
export const coinGeckoLogo = (url: string | null | undefined) =>
  url && url.startsWith("https://coin-images.coingecko.com/coins/images/") ? url : null;

/** CoinGecko ignores unknown query parameters without an error, so a misspelled filter returns unfiltered results. Its
429 means the plan's per-minute call limit is used up until the minute resets, so a 429 is not retried. */
export function coingecko<T>(
  path: string,
  query: Record<string, string | number | boolean> = {},
  { deadlineMs }: Pick<ReadOptions, "deadlineMs"> = {},
): Promise<T> {
  const url = new URL(BASE_URL + path);
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
  return readJson<T>("CoinGecko", url, { headers: { "x-cg-pro-api-key": coingeckoApiKey() } }, { retryRateLimited: false, deadlineMs });
}
