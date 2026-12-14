import "server-only";

import { withoutSpikes, type PricePoint } from "@/lib/stretches";
import { getDailyPrices } from "@/server/coingecko/history";
import { getSolanaMints } from "@/server/coingecko/listings";
import { findPricePools, getDailyCloseHistory } from "@/server/lp/pools";
import { getLiquidStakingTokens } from "@/server/staking/liquidStaking";
import { getYieldDollars } from "@/server/staking/yieldDollars";

/** Two years of a staking token's pool history: four pages of pool candles. */
const STAKING_HISTORY_DAYS = 720;

/**
 * A way to earn whose token price grows by itself, so its daily price history is a record of what holding it paid:
 * liquid staking tokens, priced in SOL, and yield-bearing dollars, priced in US dollars. `id` matches the yield
 * finder's option id. */
export type GrowthOption = { id: string; name: string; coinId: string; mint: string; unit: "SOL" | "USD" };

/** Staking tokens first, then yield-bearing dollars, each largest first. */
export async function getGrowthOptions(): Promise<GrowthOption[]> {
  const [staking, dollars] = await Promise.all([getLiquidStakingTokens(), getYieldDollars()]);
  return [
    ...staking.map((token): GrowthOption => ({ id: `stake-${token.mint}`, name: token.name, coinId: token.id, mint: token.mint, unit: "SOL" })),
    ...dollars.map((token): GrowthOption => ({ id: `dollar-${token.mint}`, name: token.name, coinId: token.id, mint: token.mint, unit: "USD" })),
  ];
}

/**
 * The option's daily price history in its own unit, oldest first, without one-day glitches. A staking token is priced
 * from its largest SOL pool, because CoinGecko's daily price in SOL jumps by up to 25% in a day for these tokens; a
 * yield-bearing dollar uses CoinGecko's daily dollar price over its whole history. */
export async function getGrowthHistory(option: GrowthOption): Promise<PricePoint[]> {
  if (option.unit === "USD") return withoutSpikes(await getDailyPrices(option.coinId, "max"));
  const { "wrapped-solana": solMint } = await getSolanaMints(["wrapped-solana"]);
  if (!solMint) throw new Error("No Solana mint listed for wrapped SOL");
  const [pool] = await findPricePools(option.mint, solMint, 1);
  if (!pool) return [];
  return withoutSpikes(await getDailyCloseHistory(pool.address, pool.baseMint === option.mint ? "base" : "quote", STAKING_HISTORY_DAYS));
}
