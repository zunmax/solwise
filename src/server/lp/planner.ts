import "server-only";

import type { LpPair } from "@/lib/lpPairs";
import { getSolanaMints } from "@/server/coingecko/listings";
import { findPairPools, getDailyCandles, type Pool } from "./pools";

/** The planner replays the last 30 days. */
const HISTORY_DAYS = 30;

export type PairPools ={ baseMint: string; quoteMint: string; pools: Pool[] };
export type PairHistory = {
  /** Daily closes of the pair's base token priced in its quote token, oldest first. */
  prices: { time: number; price: number }[];
  dailyVolumesUsd: Record<string, number[]>;
};

export async function getPairPools(pair: LpPair): Promise<PairPools> {
  const mints = await getSolanaMints([pair.base, pair.quote]);
  const baseMint = mints[pair.base];
  const quoteMint = mints[pair.quote];
  if (!baseMint || !quoteMint) throw new Error(`No Solana mint listed for ${pair.label}`);
  return { baseMint, quoteMint, pools: await findPairPools(baseMint, quoteMint) };
}

/** The price path comes from the busiest pool; every pool of the pair follows nearly the same path. */
export async function getPairHistory({ baseMint, pools }: PairPools): Promise<PairHistory> {
  if (!pools.length) return { prices: [], dailyVolumesUsd: {} };
  const busiest = pools[0];
  const [priceCandles, ...volumeCandles] = await Promise.all([
    getDailyCandles(busiest.address, "token", busiest.baseMint === baseMint ? "base" : "quote", HISTORY_DAYS),
    ...pools.map((pool) => getDailyCandles(pool.address, "usd", "base", HISTORY_DAYS)),
  ]);
  return {
    prices: priceCandles.map((candle) => ({ time: candle.time, price: candle.close })),
    dailyVolumesUsd: Object.fromEntries(pools.map((pool, index) => [pool.address, volumeCandles[index].map((candle) => candle.volume)])),
  };
}
