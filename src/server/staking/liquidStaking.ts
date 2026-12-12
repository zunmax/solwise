import "server-only";

import { cacheLife } from "next/cache";
import { fitAnnualYield, type FittedYield } from "@/lib/annualYield";
import { coingecko } from "@/server/coingecko/client";
import { getSolanaMints } from "@/server/coingecko/listings";
import { findPricePools, getDailyCandles } from "@/server/lp/pools";
import { isFreshQuote, type CategoryCoin, type YieldToken } from "./yieldTokens";

const LST_CATEGORY = "liquid-staked-sol";
const LSTS_SHOWN = 12;
export const STAKING_WINDOW_DAYS = 90;
/** A pool that traded on fewer days does not give a fair 90-day figure. */
const MIN_DAYS = 60;
const POOLS_TRIED = 3;

/** A liquid staking token in SOL: its price in SOL grows by the staking reward, which is its yield. */
export type StakingYield = { yield: FittedYield; priceInSol: number; days: number };

/** The largest liquid staking tokens that CoinGecko still updates, with their Solana mints. */
export async function getLiquidStakingTokens(): Promise<YieldToken[]> {
  "use cache";
  cacheLife("market");

  const coins = await coingecko<CategoryCoin[]>("/coins/markets", {
    vs_currency: "usd",
    category: LST_CATEGORY,
    order: "market_cap_desc",
    per_page: 50,
  });
  const live = coins.filter(isFreshQuote);
  const mints = await getSolanaMints(live.map((coin) => coin.id));
  return live
    .filter((coin) => mints[coin.id])
    .slice(0, LSTS_SHOWN)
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

/**
 * Fits the token's daily price in SOL from up to three of its SOL pools on CoinGecko, and keeps the steadiest series.
 * Returns null when no pool has enough history. */
async function measureStakingYield(mint: string, solMint: string): Promise<StakingYield | null> {
  const pools = await findPricePools(mint, solMint, POOLS_TRIED);
  const series = await Promise.all(
    pools.map((pool) => getDailyCandles(pool.address, "token", pool.baseMint === mint ? "base" : "quote", STAKING_WINDOW_DAYS)),
  );
  const measured = series.flatMap((candles) => {
    /** Days without trades repeat the last close, so a quiet pool's flat line would pass as a steady price. */
    if (candles.filter((candle) => candle.volume > 0).length < MIN_DAYS) return [];
    const fitted = fitAnnualYield(candles.map((candle) => ({ time: candle.time, price: candle.close })));
    return fitted ? [{ yield: fitted, priceInSol: candles[candles.length - 1].close, days: candles.length }] : [];
  });
  return measured.sort((a, b) => a.yield.noiseBp - b.yield.noiseBp)[0] ?? null;
}

/** Staking yields by mint; a token with no usable SOL pool maps to null. */
export async function getStakingYields(tokens: YieldToken[]): Promise<Record<string, StakingYield | null>> {
  const { "wrapped-solana": solMint } = await getSolanaMints(["wrapped-solana"]);
  if (!solMint) throw new Error("No Solana mint listed for wrapped SOL");
  const yields = await Promise.all(tokens.map((token) => measureStakingYield(token.mint, solMint)));
  return Object.fromEntries(tokens.map((token, index) => [token.mint, yields[index]]));
}
