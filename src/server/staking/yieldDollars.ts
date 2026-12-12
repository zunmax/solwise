import "server-only";

import { cacheLife } from "next/cache";
import { fitAnnualYield, type FittedYield } from "@/lib/annualYield";
import { coingecko } from "@/server/coingecko/client";
import { getDailyPrices } from "@/server/coingecko/history";
import { getSolanaMints } from "@/server/coingecko/listings";
import { isFreshQuote, type CategoryCoin, type YieldToken } from "./yieldTokens";

const CATEGORY = "yield-bearing-stablecoins";
/**
 * Solana yield-bearing dollars that CoinGecko lists outside that category: Solstice eUSX and Huma PST-USDC. Jupiter
 * Lend's jlUSDC is left out, because the finder already lists it as lending USDC on Jupiter Lend. */
const UNTAGGED_COIN_IDS = ["solstice-eusx", "payfi-strategy-token-usdc"];
export const DOLLAR_WINDOW_DAYS = 90;
const MIN_DAYS = 60;

/** Yield-bearing dollars that CoinGecko still updates and that have a Solana mint, largest first; a zero market cap sorts last. */
export async function getYieldDollars(): Promise<YieldToken[]> {
  "use cache";
  cacheLife("market");

  const [tagged, untagged] = await Promise.all([
    coingecko<CategoryCoin[]>("/coins/markets", { vs_currency: "usd", category: CATEGORY, order: "market_cap_desc", per_page: 250 }),
    coingecko<CategoryCoin[]>("/coins/markets", { vs_currency: "usd", ids: UNTAGGED_COIN_IDS.join(",") }),
  ]);
  const byId = new Map([...tagged, ...untagged].map((coin) => [coin.id, coin]));
  const live = [...byId.values()].filter(isFreshQuote).sort((a, b) => (b.market_cap ?? 0) - (a.market_cap ?? 0));
  const mints = await getSolanaMints(live.map((coin) => coin.id));
  return live
    .filter((coin) => mints[coin.id])
    .map((coin) => ({ id: coin.id, name: coin.name, mint: mints[coin.id] }));
}

/** Yield from the 90-day USD price, by mint; null with less than 60 days of history. */
export async function getDollarYields(tokens: YieldToken[]): Promise<Record<string, FittedYield | null>> {
  const histories = await Promise.all(tokens.map((token) => getDailyPrices(token.id, DOLLAR_WINDOW_DAYS)));
  return Object.fromEntries(
    tokens.map((token, index) => [token.mint, histories[index].length >= MIN_DAYS ? fitAnnualYield(histories[index]) : null]),
  );
}
