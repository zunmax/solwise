import "server-only";

import { cacheLife } from "next/cache";
import { fitAnnualYield, type FittedYield } from "@/lib/annualYield";
import { coingecko } from "@/server/coingecko/client";
import { getSolanaMints } from "@/server/coingecko/listings";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { isFreshQuote, type CategoryCoin, type YieldToken } from "./yieldTokens";

const CATEGORY = "yield-bearing-stablecoins";
/**
 * Solana yield-bearing dollars that CoinGecko lists outside that category: Solstice eUSX, Huma PST-USDC and Jupiter
 * Lend's jlUSDC receipt token. */
const UNTAGGED_COIN_IDS = ["solstice-eusx", "payfi-strategy-token-usdc", "jupiter-lend-usdc"];
export const DOLLAR_WINDOW_DAYS = 90;
const MIN_DAYS = 60;

/** `solanaReserveUsd` is the money in the token's Solana pools, which limits how much can be bought there. */
export type DollarYield = { yield: FittedYield | null; solanaReserveUsd: number | null };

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
    .map((coin) => ({
      id: coin.id,
      symbol: coin.symbol.toUpperCase(),
      name: coin.name,
      imageUrl: coin.image,
      mint: mints[coin.id],
      priceUsd: coin.current_price,
      marketCapUsd: coin.market_cap || null,
      volume24hUsd: coin.total_volume,
    }));
}

/** Daily USD prices for the window. The last point of `market_chart` is the live price, off the daily grid, so it is dropped. */
async function getDailyPrices(coinId: string): Promise<{ time: number; price: number }[]> {
  "use cache";
  cacheLife("history");

  const { prices } = await coingecko<{ prices: [number, number][] }>(`/coins/${encodeURIComponent(coinId)}/market_chart`, {
    vs_currency: "usd",
    days: DOLLAR_WINDOW_DAYS,
    interval: "daily",
  });
  return prices.slice(0, -1).map(([time, price]) => ({ time, price }));
}

/** Yield from the 90-day USD price, and Solana pool reserves, by mint. */
export async function getDollarYields(tokens: YieldToken[]): Promise<Record<string, DollarYield>> {
  const [histories, onchain] = await Promise.all([
    Promise.all(tokens.map((token) => getDailyPrices(token.id))),
    getOnchainTokens(tokens.map((token) => token.mint)),
  ]);
  return Object.fromEntries(
    tokens.map((token, index) => [
      token.mint,
      {
        yield: histories[index].length >= MIN_DAYS ? fitAnnualYield(histories[index]) : null,
        solanaReserveUsd: onchain[token.mint]?.reserveUsd ?? null,
      },
    ]),
  );
}
