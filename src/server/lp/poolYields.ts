import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "@/server/coingecko/client";
import type { PoolFee } from "./poolFees";
import { getDailyCandles, LP_DEX_IDS, toPool, type Pool, type PoolRow } from "./pools";

const MEGAFILTER_PAGES = 3;
const MIN_RESERVE_USD = 250_000;
const MIN_VOLUME_USD = 100_000;
/** The busiest pools are ranked; each needs its own volume history, so the count stays small. */
const POOLS_RANKED = 30;
export const VOLUME_DAYS = 7;
/** Pools that trade more than ten times their reserve every day are usually wash-traded. */
export const MAX_DAILY_TURNOVER = 10;
const DAYS_PER_YEAR = 365;

type IncludedToken = { id: string; type: string; attributes: { coingecko_coin_id: string | null } };
type MegafilterPage = { data: PoolRow[]; included?: IncludedToken[] };

/** `baseCoinId` and `quoteCoinId` are both CoinGecko coin ids: pools with an unlisted token are left out. */
export type PoolCandidate = Pool & { baseCoinId: string; quoteCoinId: string };
/** `feeApr` is the yearly fee income of the whole pool as a percent of its reserve, at the average daily volume. */
export type PoolYield = PoolCandidate & { fee: PoolFee; avgVolumeUsd: number; turnover: number; feeApr: number };
/** `unmeasured` counts pools of a type whose fee Bagcheck cannot read, or with no volume history. */
export type PoolRanking = { ranked: PoolYield[]; washTraded: number; unmeasured: number };

async function getMegafilterPage(page: number): Promise<MegafilterPage> {
  "use cache";
  cacheLife("market");

  return coingecko<MegafilterPage>("/onchain/pools/megafilter", {
    networks: "solana",
    dexes: [...LP_DEX_IDS].join(","),
    sort: "h24_volume_usd_desc",
    reserve_in_usd_min: MIN_RESERVE_USD,
    h24_volume_usd_min: MIN_VOLUME_USD,
    /** Leaves out pools whose base token is not on CoinGecko; the quote token is checked below. */
    checks: "on_coingecko",
    include: "base_token,quote_token",
    page,
  });
}

/** The busiest Orca, Raydium and Meteora pools on Solana whose two tokens are both listed on CoinGecko. */
export async function getTopPools(): Promise<PoolCandidate[]> {
  const pages = await Promise.all(Array.from({ length: MEGAFILTER_PAGES }, (_, index) => getMegafilterPage(index + 1)));
  const coinIdByToken = new Map(
    pages.flatMap((page) => page.included ?? []).map((token) => [token.id, token.attributes.coingecko_coin_id]),
  );
  const byAddress = new Map<string, PoolCandidate>();
  for (const row of pages.flatMap((page) => page.data)) {
    const baseCoinId = coinIdByToken.get(row.relationships.base_token.data.id);
    const quoteCoinId = coinIdByToken.get(row.relationships.quote_token.data.id);
    if (baseCoinId && quoteCoinId) byAddress.set(row.attributes.address, { ...toPool(row), baseCoinId, quoteCoinId });
  }
  return [...byAddress.values()].sort((a, b) => b.volume24hUsd - a.volume24hUsd).slice(0, POOLS_RANKED);
}

/** Average daily USD volume over the last week, which one busy day cannot inflate the way 24-hour volume can. */
async function getAverageVolume(pool: Pool): Promise<number | null> {
  const candles = await getDailyCandles(pool.address, "usd", "base", VOLUME_DAYS);
  return candles.length ? candles.reduce((sum, candle) => sum + candle.volume, 0) / candles.length : null;
}

export async function getAverageVolumes(pools: Pool[]): Promise<Record<string, number | null>> {
  const volumes = await Promise.all(pools.map(getAverageVolume));
  return Object.fromEntries(pools.map((pool, index) => [pool.address, volumes[index]]));
}

/** Ranks pools by fee APR. Pools that cannot be measured or look wash-traded are counted, not ranked. */
export function rankPools(
  pools: PoolCandidate[],
  fees: Record<string, PoolFee>,
  volumes: Record<string, number | null>,
): PoolRanking {
  let washTraded = 0;
  let unmeasured = 0;
  const ranked: PoolYield[] = [];
  for (const pool of pools) {
    const fee = fees[pool.address];
    const avgVolumeUsd = volumes[pool.address];
    if (!fee || avgVolumeUsd == null) {
      unmeasured += 1;
      continue;
    }
    const turnover = avgVolumeUsd / pool.reserveUsd;
    if (turnover > MAX_DAILY_TURNOVER) {
      washTraded += 1;
      continue;
    }
    const feeApr = turnover * fee.feeRate * fee.lpShare * DAYS_PER_YEAR * 100;
    ranked.push({ ...pool, fee, avgVolumeUsd, turnover, feeApr });
  }
  return { ranked: ranked.sort((a, b) => b.feeApr - a.feeApr), washTraded, unmeasured };
}
