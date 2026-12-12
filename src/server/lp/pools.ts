import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "@/server/coingecko/client";

const NETWORK_PREFIX = "solana_";
const TOKEN_POOL_PAGES = 2;
/** Pools smaller than this are too thin to plan a position in. */
const MIN_RESERVE_USD = 50_000;
const POOLS_COMPARED = 6;
/** CoinGecko dex ids of venues anyone can provide liquidity to. Proprietary market makers such as HumidiFi are left out. */
const LP_DEX_IDS = new Set(["orca", "raydium", "raydium-clmm", "meteora", "meteora-damm-v2", "meteora-dlmm-pro"]);
const HISTORY_DAYS = 30;
const DAY_SECONDS = 86_400;

type PoolRow = {
  attributes: { address: string; name: string; reserve_in_usd: string; volume_usd: { h24: string } };
  relationships: {
    base_token: { data: { id: string } };
    quote_token: { data: { id: string } };
    dex: { data: { id: string } };
  };
};

export type Pool = {
  address: string;
  name: string;
  dexId: string;
  baseMint: string;
  quoteMint: string;
  reserveUsd: number;
  volume24hUsd: number;
};

const mintOf = (id: string) => id.slice(NETWORK_PREFIX.length);

async function tokenPools(mint: string, page: number): Promise<PoolRow[]> {
  "use cache";
  cacheLife("history");

  const { data } = await coingecko<{ data: PoolRow[] }>(`/onchain/networks/solana/tokens/${mint}/pools`, {
    include: "dex",
    sort: "h24_volume_usd_liquidity_desc",
    page,
  });
  return data;
}

async function searchPools(mint: string): Promise<PoolRow[]> {
  "use cache";
  cacheLife("history");

  const { data } = await coingecko<{ data: PoolRow[] }>("/onchain/search/pools", { query: mint, network: "solana" });
  return data;
}

/**
 * The busiest pools that hold exactly these two mints, in either order. Matching on mints, never on names,
 * keeps out fake pools that copy a symbol and report enormous reserves. */
export async function findPairPools(mintA: string, mintB: string): Promise<Pool[]> {
  const pages = await Promise.all([
    searchPools(mintA),
    searchPools(mintB),
    ...Array.from({ length: TOKEN_POOL_PAGES }, (_, index) => tokenPools(mintA, index + 1)),
  ]);
  const pair = new Set([mintA, mintB]);
  const byAddress = new Map<string, Pool>();
  for (const row of pages.flat()) {
    const baseMint = mintOf(row.relationships.base_token.data.id);
    const quoteMint = mintOf(row.relationships.quote_token.data.id);
    if (baseMint === quoteMint || !pair.has(baseMint) || !pair.has(quoteMint)) continue;
    if (!LP_DEX_IDS.has(row.relationships.dex.data.id)) continue;
    byAddress.set(row.attributes.address, {
      address: row.attributes.address,
      name: row.attributes.name,
      dexId: row.relationships.dex.data.id,
      baseMint,
      quoteMint,
      reserveUsd: Number(row.attributes.reserve_in_usd),
      volume24hUsd: Number(row.attributes.volume_usd.h24),
    });
  }
  return [...byAddress.values()]
    .filter((pool) => pool.reserveUsd >= MIN_RESERVE_USD)
    .sort((a, b) => b.volume24hUsd - a.volume24hUsd)
    .slice(0, POOLS_COMPARED);
}

type Candle = [number, number, number, number, number, number];

/**
 * The last 30 complete daily candles, oldest first. Today's candle is still open, so it is left out.
 * `currency: "usd"` gives USD volume; `"token"` gives the price of `token` in the pool's other token. */
export async function getDailyCandles(
  poolAddress: string,
  currency: "usd" | "token",
  token: "base" | "quote",
): Promise<{ time: number; close: number; volume: number }[]> {
  "use cache";
  cacheLife("history");

  const { data } = await coingecko<{ data: { attributes: { ohlcv_list: Candle[] } } }>(
    `/onchain/networks/solana/pools/${poolAddress}/ohlcv/day`,
    { limit: HISTORY_DAYS + 1, currency, token, include_empty_intervals: true },
  );
  const todayStart = Math.floor(Date.now() / 1000 / DAY_SECONDS) * DAY_SECONDS;
  return data.attributes.ohlcv_list
    .filter(([time]) => time < todayStart)
    .slice(0, HISTORY_DAYS)
    .reverse()
    .map(([time, , , , close, volume]) => ({ time: time * 1000, close, volume }));
}
