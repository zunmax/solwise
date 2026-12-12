import "server-only";

import { cacheLife } from "next/cache";
import { UpstreamError } from "@/server/http";
import { coingecko } from "./client";

/** CoinGecko accepts at least 30 addresses per `tokens/multi` request on every plan. */
const MINTS_PER_REQUEST = 30;

/**
 * A Solana token as CoinGecko's onchain data sees it. `priceUsd` comes from its most liquid pool; `coinId` links it to
 * CoinGecko's coin pages when the token is listed there. */
export type OnchainToken = { symbol: string; name: string; coinId: string | null; priceUsd: number | null; marketCapUsd: number | null };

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
};

const numberOrNull = (text: string | null | undefined) => (text == null ? null : Number(text));

/** Symbol, price and size by mint. Mints CoinGecko does not track are absent. */
export async function getOnchainTokens(mints: string[]): Promise<Record<string, OnchainToken>> {
  "use cache";
  cacheLife("prices");

  const unique = [...new Set(mints)].sort();
  const batches = Array.from({ length: Math.ceil(unique.length / MINTS_PER_REQUEST) }, (_, index) =>
    unique.slice(index * MINTS_PER_REQUEST, (index + 1) * MINTS_PER_REQUEST),
  );
  const responses = await Promise.all(
    batches.map((batch) => coingecko<{ data: TokenRow[] }>(`/onchain/networks/solana/tokens/multi/${batch.join(",")}`)),
  );
  return Object.fromEntries(
    responses.flatMap(({ data }) =>
      data.map(({ attributes }) => [
        attributes.address,
        {
          symbol: attributes.symbol,
          name: attributes.name,
          coinId: attributes.coingecko_coin_id,
          priceUsd: numberOrNull(attributes.price_usd),
          marketCapUsd: numberOrNull(attributes.market_cap_usd) || numberOrNull(attributes.fdv_usd) || null,
        },
      ]),
    ),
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
