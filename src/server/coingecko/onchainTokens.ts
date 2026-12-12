import "server-only";

import { cacheLife } from "next/cache";
import { UpstreamError } from "@/server/http";
import { coingecko } from "./client";

/** CoinGecko accepts at least 30 addresses per `tokens/multi` request on every plan. */
const MINTS_PER_REQUEST = 30;

/**
 * A Solana token as CoinGecko's onchain data sees it. `priceUsd` comes from its most liquid pool; `coinId` links it to
 * CoinGecko's coin pages when the token is listed there. `marketCapUsd` counts every chain the coin is on;
 * `solanaValueUsd` only the supply of this Solana mint. */
export type OnchainToken = {
  symbol: string;
  name: string;
  coinId: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  solanaValueUsd: number | null;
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
    /** The supply of this mint on Solana, in whole tokens; it matches the RPC's getTokenSupply. */
    normalized_total_supply: string | null;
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
      data.map(({ attributes }) => {
        const priceUsd = numberOrNull(attributes.price_usd);
        const supply = numberOrNull(attributes.normalized_total_supply);
        return [
          attributes.address,
          {
            symbol: attributes.symbol,
            name: attributes.name,
            coinId: attributes.coingecko_coin_id,
            priceUsd,
            marketCapUsd: numberOrNull(attributes.market_cap_usd) || numberOrNull(attributes.fdv_usd) || null,
            solanaValueUsd: priceUsd === null || supply === null ? null : priceUsd * supply,
          },
        ];
      }),
    ),
  );
}

type TokenDetails = { data: { attributes: { holders: { count: number | null } | null } } };

/**
 * How many wallets hold the token, as CoinGecko last counted; null where unknown. CoinGecko answers 404 for a token it
 * does not index, which is an empty answer, not a failure. */
export async function getTokenHolders(mint: string): Promise<number | null> {
  "use cache";
  cacheLife("history");

  try {
    const { data } = await coingecko<TokenDetails>(`/onchain/networks/solana/tokens/${mint}/info`);
    return data.attributes.holders?.count ?? null;
  } catch (error) {
    if (error instanceof UpstreamError && error.status === 404) return null;
    throw error;
  }
}
