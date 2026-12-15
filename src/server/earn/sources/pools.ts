import "server-only";

import { expectedYearlyLoss } from "@/lib/impermanentLoss";
import { orNull } from "@/server/dataFailure";
import { getPoolFees } from "@/server/lp/poolFees";
import { getDailyCandles } from "@/server/lp/pools";
import { getAverageVolumes, getTopPools, rankPools, VOLUME_DAYS } from "@/server/lp/poolYields";
import { getTokenFamilies } from "../families";
import type { Exposure, Opportunity, SourceResult } from "../types";

/** Daily closes behind a pool's expected loss to price moves. */
const LOSS_WINDOW_DAYS = 30;

/** A pool has an exposure other than mixed when both its tokens are in the same family. */
export async function poolSource(exposure: Exposure): Promise<SourceResult> {
  const pools = await getTopPools();
  const familyOf = await getTokenFamilies(pools.flatMap((pool) => [pool.baseCoinId, pool.quoteCoinId]));
  const classify = (base: string, quote: string): Exposure => {
    const family = familyOf(base)?.exposure;
    return family !== undefined && family === familyOf(quote)?.exposure ? family : "mixed";
  };
  const chosen = pools.filter((pool) => classify(pool.baseCoinId, pool.quoteCoinId) === exposure);
  const [fees, volumes] = await Promise.all([getPoolFees(chosen.map((pool) => pool.address)), getAverageVolumes(chosen)]);
  const ranked = rankPools(chosen, fees, volumes);
  /** Only pools whose two tokens move apart lose to price moves; the price of one in the other comes from the pool's own candles. */
  const losses =
    exposure === "mixed"
      ? await Promise.all(
          ranked.map(async (pool) => {
            const candles = await orNull(getDailyCandles(pool.address, "token", "base", LOSS_WINDOW_DAYS));
            return candles ? expectedYearlyLoss(candles.map((candle) => candle.close)) : null;
          }),
        )
      : ranked.map(() => null);
  const rows = ranked.map(
    (pool, index): Opportunity => ({
      id: `pool-${pool.address}`,
      kind: "pool",
      name: pool.name,
      platform: pool.fee.kind,
      exposure,
      apy: pool.feeApr,
      rewardsApy: null,
      apy7d: null,
      apyBasis: `Fees over ${VOLUME_DAYS} days${pool.fee.feeIsMinimum ? ", at least" : ""}`,
      fees: [
        { label: "Swap fee", percent: pool.fee.feeRate * 100, applies: "swap" },
        { label: "Protocol share of fees", percent: (1 - pool.fee.lpShare) * 100, applies: "yield" },
      ],
      sizeUsd: pool.reserveUsd,
      exit: { kind: "pool" },
      heldMint: null,
      underlyingMints: [pool.baseMint, pool.quoteMint],
      /** CoinGecko names a pool "BASE / QUOTE", sometimes followed by its fee tier. */
      underlyingLabels: pool.name.split(" / ").map((part) => part.split(" ")[0]),
      priceMoveLoss: losses[index] ?? undefined,
      marketExposed: exposure === "mixed",
      address: pool.address,
    }),
  );
  return { rows };
}
