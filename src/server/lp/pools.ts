import "server-only";

import { cacheLife } from "next/cache";
import { chunk } from "@/lib/chunk";
import { coingecko } from "@/server/coingecko/client";
import { UpstreamError } from "@/server/http";

const NETWORK_PREFIX = "solana_";
const TOKEN_POOL_PAGES = 2;
/** Pools smaller than this are too thin to plan a position in or to read a price from. */
const MIN_RESERVE_USD = 50_000;
/** The planner compares only this many pools, the busiest by 24-hour volume. */
export const POOLS_COMPARED = 6;
/** CoinGecko dex ids of venues anyone can provide liquidity to. Proprietary market makers such as HumidiFi are left out. */
export const LP_DEX_IDS = new Set(["orca", "raydium", "raydium-clmm", "meteora", "meteora-damm-v2", "meteora-dlmm-pro"]);
const DAY_SECONDS = 86_400;

/** A pool as CoinGecko's onchain endpoints return it. */
export type PoolRow = {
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

export function toPool(row: PoolRow): Pool {
  return {
    address: row.attributes.address,
    name: row.attributes.name,
    dexId: row.relationships.dex.data.id,
    baseMint: mintOf(row.relationships.base_token.data.id),
    quoteMint: mintOf(row.relationships.quote_token.data.id),
    reserveUsd: Number(row.attributes.reserve_in_usd),
    volume24hUsd: Number(row.attributes.volume_usd.h24),
  };
}

/** True when the pool holds exactly these two different mints, in either order. */
const holdsPair = (pool: Pool, pair: Set<string>) =>
  pool.baseMint !== pool.quoteMint && pair.has(pool.baseMint) && pair.has(pool.quoteMint);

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
  for (const pool of pages.flat().map(toPool)) {
    if (holdsPair(pool, pair) && LP_DEX_IDS.has(pool.dexId)) byAddress.set(pool.address, pool);
  }
  return [...byAddress.values()]
    .filter((pool) => pool.reserveUsd >= MIN_RESERVE_USD)
    .sort((a, b) => b.volume24hUsd - a.volume24hUsd)
    .slice(0, POOLS_COMPARED);
}

/** A token CoinGecko returns beside pools when asked to include them; `coingecko_coin_id` is null for unlisted tokens. */
export type IncludedToken = { id: string; attributes: { coingecko_coin_id: string | null } };

/** Swaps in a pool over one window. A buy takes the pool's base token out of the pool; a sell puts it in. */
type SwapCounts = { buys: number; sells: number };

/** A pool as the token's pool list returns it, with its swap counts over the last 6 and 24 hours. */
type TokenPoolRow = PoolRow & { attributes: { transactions: { h6: SwapCounts; h24: SwapCounts } } };

/**
 * CoinGecko answers 404 for a token its onchain data does not index; that is an empty answer, not a failure, so it is
 * cached like any other instead of being asked for again on every page load. */
async function tokenPoolsWithTokens(mint: string): Promise<{ data: TokenPoolRow[]; included?: IncludedToken[] }> {
  "use cache";
  cacheLife("history");

  try {
    return await coingecko(`/onchain/networks/solana/tokens/${mint}/pools`, {
      include: "base_token,quote_token",
      sort: "h24_volume_usd_liquidity_desc",
      page: 1,
    });
  } catch (error) {
    if (error instanceof UpstreamError && error.status === 404) return { data: [] };
    throw error;
  }
}

/** True when `mint` is the pool's base token, the side its buy and sell counts are told from. */
export const isPoolBase = (row: PoolRow, mint: string) => row.relationships.base_token.data.id === `${NETWORK_PREFIX}${mint}`;

/**
 * The token's busiest pools on any DEX, in CoinGecko's order of volume and liquidity, leaving out pools whose other
 * token CoinGecko does not list: spoofed pools pair a fake token valued at billions with a real one. */
export async function getListedTokenPools(mint: string): Promise<TokenPoolRow[]> {
  const { data, included = [] } = await tokenPoolsWithTokens(mint);
  const listed = new Set(included.filter((token) => token.attributes.coingecko_coin_id).map((token) => token.id));
  return data.filter((row) => listed.has((isPoolBase(row, mint) ? row.relationships.quote_token : row.relationships.base_token).data.id));
}

export async function getTokenPoolAddresses(mint: string, limit: number): Promise<string[]> {
  return (await getListedTokenPools(mint)).slice(0, limit).map((row) => row.attributes.address);
}

/** CoinGecko accepts 50 addresses per `pools/multi` request on the Analyst plan, which Solwise needs. */
const POOLS_PER_REQUEST = 50;

/** How much of a pool's money sits on each side, in dollars. */
export type PoolSides = { baseMint: string; quoteMint: string; baseUsd: number; quoteUsd: number };

type CompositionRow = PoolRow & { attributes: { base_token_liquidity_usd: string | null; quote_token_liquidity_usd: string | null } };

/** Each pool's dollars on each side. Pools CoinGecko gives no split for are left out. */
export async function getPoolSides(addresses: string[]): Promise<PoolSides[]> {
  return readPoolSides([...new Set(addresses)].sort());
}

/** Cached by its argument, so callers pass the addresses sorted and unique: the same set in another order reuses the entry. */
async function readPoolSides(unique: string[]): Promise<PoolSides[]> {
  "use cache";
  cacheLife("market");

  const batches = chunk(unique, POOLS_PER_REQUEST);
  const responses = await Promise.all(
    batches.map((batch) =>
      coingecko<{ data: CompositionRow[] }>(`/onchain/networks/solana/pools/multi/${batch.join(",")}`, { include_composition: true }),
    ),
  );
  return responses.flatMap(({ data }) =>
    data.flatMap((row) => {
      const { base_token_liquidity_usd: base, quote_token_liquidity_usd: quote } = row.attributes;
      if (base == null || quote == null) return [];
      return {
        baseMint: mintOf(row.relationships.base_token.data.id),
        quoteMint: mintOf(row.relationships.quote_token.data.id),
        baseUsd: Number(base),
        quoteUsd: Number(quote),
      };
    }),
  );
}

/**
 * Pools on any DEX that hold exactly `mint` and `otherMint`, busiest first, for reading the price of one in the other.
 * A pool holding a few hundred dollars can drift from the market price for days, so pools below the reserve floor are
 * skipped; the caller judges the rest by the noise of their price series. */
export async function findPricePools(mint: string, otherMint: string, limit: number): Promise<Pool[]> {
  const pair = new Set([mint, otherMint]);
  return (await tokenPools(mint, 1))
    .map(toPool)
    .filter((pool) => holdsPair(pool, pair) && pool.reserveUsd >= MIN_RESERVE_USD)
    .slice(0, limit);
}

type Candle = [number, number, number, number, number, number];

/** One pool OHLCV request covers at most six months of daily candles, so longer histories are read in pages. */
const CANDLE_DAYS_PER_REQUEST = 180;

/**
 * Up to `days` complete daily closes of `token` priced in the pool's other token, oldest first, read back page by page
 * until the pool's history runs out. Days without trades repeat the last close. */
export async function getDailyCloseHistory(poolAddress: string, token: "base" | "quote", days: number): Promise<{ time: number; price: number }[]> {
  "use cache";
  cacheLife("daily");

  const candles: Candle[] = [];
  let before = Math.floor(Date.now() / 1000 / DAY_SECONDS) * DAY_SECONDS;
  while (candles.length < days) {
    const { data } = await coingecko<{ data: { attributes: { ohlcv_list: Candle[] } } }>(`/onchain/networks/solana/pools/${poolAddress}/ohlcv/day`, {
      limit: Math.min(CANDLE_DAYS_PER_REQUEST, days - candles.length),
      currency: "token",
      token,
      include_empty_intervals: true,
      before_timestamp: before,
    });
    const page = data.attributes.ohlcv_list.filter(([time]) => time < before);
    if (!page.length) break;
    candles.push(...page);
    before = Math.min(...page.map(([time]) => time));
  }
  return candles.sort((a, b) => a[0] - b[0]).map(([time, , , , close]) => ({ time: time * 1000, price: close }));
}

/**
 * The last `days` complete daily candles, oldest first. Today's candle is still open, so it is left out.
 * `currency: "usd"` gives USD volume; `"token"` gives the price of `token` in the pool's other token. */
export async function getDailyCandles(
  poolAddress: string,
  currency: "usd" | "token",
  token: "base" | "quote",
  days: number,
): Promise<{ time: number; close: number; volume: number }[]> {
  "use cache";
  cacheLife("daily");

  const { data } = await coingecko<{ data: { attributes: { ohlcv_list: Candle[] } } }>(
    `/onchain/networks/solana/pools/${poolAddress}/ohlcv/day`,
    { limit: days + 1, currency, token, include_empty_intervals: true },
  );
  const todayStart = Math.floor(Date.now() / 1000 / DAY_SECONDS) * DAY_SECONDS;
  return data.attributes.ohlcv_list
    .filter(([time]) => time < todayStart)
    .slice(0, days)
    .reverse()
    .map(([time, , , , close, volume]) => ({ time: time * 1000, close, volume }));
}
