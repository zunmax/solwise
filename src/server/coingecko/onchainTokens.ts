import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/** CoinGecko accepts at least 30 addresses per `tokens/multi` request on every plan. */
const MINTS_PER_REQUEST = 30;

/**
 * A Solana token as CoinGecko's onchain data sees it. `priceUsd` comes from its most liquid pool; `coinId` links it to
 * CoinGecko's coin pages when the token is listed there. */
export type OnchainToken = { symbol: string; name: string; coinId: string | null; priceUsd: number | null; reserveUsd: number | null };

type TokenInfo = {
  attributes: {
    address: string;
    symbol: string;
    name: string;
    coingecko_coin_id: string | null;
    price_usd: string | null;
    total_reserve_in_usd: string | null;
  };
};

const numberOrNull = (text: string | null) => (text === null ? null : Number(text));

type TokenDetails = { data: { attributes: { holders: { count: number | null } | null } } };

/** How many wallets hold the token, as CoinGecko last counted. Null when CoinGecko has no count. */
export async function getHolderCount(mint: string): Promise<number | null> {
  "use cache";
  cacheLife("market");

  const { data } = await coingecko<TokenDetails>(`/onchain/networks/solana/tokens/${mint}/info`);
  return data.attributes.holders?.count ?? null;
}

/** Symbol, price and pool reserves by mint. Mints CoinGecko does not track are absent. */
export async function getOnchainTokens(mints: string[]): Promise<Record<string, OnchainToken>> {
  "use cache";
  cacheLife("prices");

  const unique = [...new Set(mints)].sort();
  const batches = Array.from({ length: Math.ceil(unique.length / MINTS_PER_REQUEST) }, (_, index) =>
    unique.slice(index * MINTS_PER_REQUEST, (index + 1) * MINTS_PER_REQUEST),
  );
  const responses = await Promise.all(
    batches.map((batch) => coingecko<{ data: TokenInfo[] }>(`/onchain/networks/solana/tokens/multi/${batch.join(",")}`)),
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
          reserveUsd: numberOrNull(attributes.total_reserve_in_usd),
        },
      ]),
    ),
  );
}
