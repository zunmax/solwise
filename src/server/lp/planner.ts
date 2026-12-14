import "server-only";

import type { LpRow } from "@/components/dashboard/LpTable";
import type { LpPair } from "@/lib/lpPairs";
import { planPosition } from "@/lib/lpPlan";
import { getSolanaMints } from "@/server/coingecko/listings";
import type { PoolFee } from "./poolFees";
import { findPairPools, getDailyCandles, type Pool } from "./pools";

/** The planner replays the last 30 days. */
export const HISTORY_DAYS = 30;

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

/** What a deposit made at the start of the history would have earned and lost in each pool of the pair. */
export function planPools(pools: Pool[], fees: Record<string, PoolFee>, history: PairHistory, depositUsd: number, rangePercent: number): LpRow[] {
  const closes = history.prices.map((point) => point.price);
  return pools.map((pool) => {
    const fee = fees[pool.address] ?? null;
    const outcome = planPosition(
      {
        address: pool.address,
        shape: fee?.shape ?? null,
        feeRate: fee?.feeRate ?? null,
        lpShare: fee?.lpShare ?? null,
        reserveUsd: pool.reserveUsd,
        dailyVolumesUsd: history.dailyVolumesUsd[pool.address] ?? [],
      },
      closes,
      depositUsd,
      rangePercent,
    );
    return {
      ...outcome,
      address: pool.address,
      name: pool.name,
      kind: fee?.kind ?? `${pool.dexId}, type unknown`,
      feeRate: fee?.feeRate ?? null,
      lpShare: fee?.lpShare ?? null,
      reserveUsd: pool.reserveUsd,
      windowDays: closes.length,
    };
  });
}
