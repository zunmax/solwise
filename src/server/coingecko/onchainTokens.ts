import "server-only";

import { cacheLife } from "next/cache";
import { UpstreamError } from "@/server/http";
import { coingecko } from "./client";

/** CoinGecko accepts at least 30 addresses per `tokens/multi` request on every plan. */
const MINTS_PER_REQUEST = 30;
const NETWORK_PREFIX = "solana_";

/**
 * A Solana token as CoinGecko's onchain data sees it. `priceUsd` comes from its most liquid pool; `coinId` links it to
 * CoinGecko's coin pages when the token is listed there. `exitLiquidityUsd` is the money on the other side of its top
 * pools: what a seller can actually receive, which a pool's total reserve hides when one side is nearly empty. */
export type OnchainToken = {
  symbol: string;
  name: string;
  coinId: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  exitLiquidityUsd: number | null;
  /** The other side's share of those pools: near 0, the pools hold almost only this token. */
  exitShare: number | null;
};

type TokenRow = {
  attributes: {
    address: string;
    symbol: string;
    name: string;
    coingecko_coin_id: string | null;
    price_usd: string | null;
    market_cap_usd: string | null;
    fdv_usd: string | null;
  };
  relationships?: { top_pools?: { data: { id: string }[] } };
};
type PoolRow = {
  id: string;
  attributes: { reserve_in_usd: string; base_token_liquidity_usd?: string; quote_token_liquidity_usd?: string };
  relationships: { base_token: { data: { id: string } } };
};

const numberOrNull = (text: string | null | undefined) => (text == null ? null : Number(text));

/** The other side of each top pool, skipping spoofed pools that claim more of this token than its whole market cap. */
function exitOf(token: TokenRow, poolById: Map<string, PoolRow>, marketCapUsd: number | null) {
  const pools = (token.relationships?.top_pools?.data ?? []).flatMap(({ id }) => poolById.get(id) ?? []);
  let other = 0;
  let reserve = 0;
  for (const pool of pools) {
    const isBase = pool.relationships.base_token.data.id === NETWORK_PREFIX + token.attributes.address;
    const own = Number((isBase ? pool.attributes.base_token_liquidity_usd : pool.attributes.quote_token_liquidity_usd) ?? NaN);
    const counter = Number((isBase ? pool.attributes.quote_token_liquidity_usd : pool.attributes.base_token_liquidity_usd) ?? NaN);
    if (!Number.isFinite(own) || !Number.isFinite(counter)) continue;
    if (marketCapUsd !== null && own > marketCapUsd * 1.05) continue;
    other += counter;
    reserve += own + counter;
  }
  return reserve > 0 ? { exitLiquidityUsd: other, exitShare: other / reserve } : { exitLiquidityUsd: null, exitShare: null };
}

/** Symbol, price, size and exit liquidity by mint. Mints CoinGecko does not track are absent. */
export async function getOnchainTokens(mints: string[]): Promise<Record<string, OnchainToken>> {
  "use cache";
  cacheLife("prices");

  const unique = [...new Set(mints)].sort();
  const batches = Array.from({ length: Math.ceil(unique.length / MINTS_PER_REQUEST) }, (_, index) =>
    unique.slice(index * MINTS_PER_REQUEST, (index + 1) * MINTS_PER_REQUEST),
  );
  const responses = await Promise.all(
    batches.map((batch) =>
      coingecko<{ data: TokenRow[]; included?: PoolRow[] }>(`/onchain/networks/solana/tokens/multi/${batch.join(",")}`, {
        include: "top_pools",
        include_composition: true,
      }),
    ),
  );
  return Object.fromEntries(
    responses.flatMap(({ data, included = [] }) => {
      const poolById = new Map(included.map((pool) => [pool.id, pool]));
      return data.map((token) => {
        const { attributes } = token;
        const marketCapUsd = numberOrNull(attributes.market_cap_usd) || numberOrNull(attributes.fdv_usd) || null;
        return [
          attributes.address,
          {
            symbol: attributes.symbol,
            name: attributes.name,
            coinId: attributes.coingecko_coin_id,
            priceUsd: numberOrNull(attributes.price_usd),
            marketCapUsd,
            ...exitOf(token, poolById, marketCapUsd),
          },
        ];
      });
    }),
  );
}

type TokenDetails = { data: { attributes: { holders: { count: number | null } | null; freeze_authority: string | null } } };

/** Holder count and whether the issuer can freeze holders' tokens, as CoinGecko last read them; null where unknown. */
export type TokenInfo = { holders: number | null; canFreeze: boolean | null };

/** CoinGecko answers 404 for a token it does not index, which is an empty answer, not a failure. */
export async function getTokenInfo(mint: string): Promise<TokenInfo> {
  "use cache";
  cacheLife("history");

  try {
    const { data } = await coingecko<TokenDetails>(`/onchain/networks/solana/tokens/${mint}/info`);
    const freeze = data.attributes.freeze_authority;
    return { holders: data.attributes.holders?.count ?? null, canFreeze: freeze === "yes" ? true : freeze === "no" ? false : null };
  } catch (error) {
    if (error instanceof UpstreamError && error.status === 404) return { holders: null, canFreeze: null };
    throw error;
  }
}
