import "server-only";

import { cacheLife } from "next/cache";
import { chunk } from "@/lib/chunk";
import { UpstreamError } from "@/server/http";
import { coingecko, coinGeckoLogo, numberOrNull } from "./client";

/** CoinGecko accepts 50 addresses per `tokens/multi` request on the Analyst plan, which Solwise needs. */
const MINTS_PER_REQUEST = 50;

/** A Solana token as CoinGecko's onchain data sees it. `priceUsd` comes from its most liquid pool; `coinId` links it to
CoinGecko's coin pages when the token is listed there. `marketCapUsd` is what trades today on every chain the coin is
on; `fdvUsd` counts the full supply, including tokens not yet released; `solanaValueUsd` only this Solana mint's supply. */
export type OnchainToken = {
  symbol: string;
  name: string;
  coinId: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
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

/** Symbol, price and size by mint. Mints CoinGecko does not track are absent. */
export async function getOnchainTokens(mints: string[]): Promise<Record<string, OnchainToken>> {
  return readOnchainTokens([...new Set(mints)].sort());
}

/** Cached by its argument, so callers pass the mints sorted and unique: the same set in another order reuses the entry. */
async function readOnchainTokens(unique: string[]): Promise<Record<string, OnchainToken>> {
  "use cache";
  cacheLife("prices");

  const batches = chunk(unique, MINTS_PER_REQUEST);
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
            marketCapUsd: numberOrNull(attributes.market_cap_usd),
            fdvUsd: numberOrNull(attributes.fdv_usd),
            solanaValueUsd: priceUsd === null || supply === null ? null : priceUsd * supply,
          },
        ];
      }),
    ),
  );
}

/** Each token's logo by mint. Mints with no logo on an allowed host are absent. */
export async function getTokenLogos(mints: string[]): Promise<Record<string, string>> {
  return readTokenLogos([...new Set(mints)].sort());
}

/** Logos rarely change, so they are cached far longer than the prices `tokens/multi` also returns. Cached by its argument,
so callers pass the mints sorted and unique. */
async function readTokenLogos(unique: string[]): Promise<Record<string, string>> {
  "use cache";
  cacheLife("listings");

  const batches = chunk(unique, MINTS_PER_REQUEST);
  const responses = await Promise.all(
    batches.map((batch) =>
      coingecko<{ data: { attributes: { address: string; image_url: string | null } }[] }>(`/onchain/networks/solana/tokens/multi/${batch.join(",")}`),
    ),
  );
  return Object.fromEntries(
    responses.flatMap(({ data }) =>
      data.flatMap(({ attributes }) => {
        const logo = coinGeckoLogo(attributes.image_url);
        return logo ? [[attributes.address, logo]] : [];
      }),
    ),
  );
}

type TokenInfoResponse = {
  data: {
    attributes: {
      name: string;
      symbol: string;
      image: { small: string | null } | null;
      coingecko_coin_id: string | null;
      gt_score: number | null;
      gt_verified: boolean | null;
      holders: { count: number | null; distribution_percentage: { top_10: string; "11_20": string; "21_40": string; rest: string } | null } | null;
      is_honeypot: boolean | "unknown" | null;
      is_nsfw: boolean | null;
      launchpad_details?: { graduation_percentage: number | null } | null;
      developer_holding_percentage: string | null;
    };
  };
};

/** GeckoTerminal's view of a Solana token. `holderShares` splits the supply among the 10 largest holders, the next 10,
the next 20 and everyone else, in percent, counting every wallet kind (exchanges and treasuries too). `honeypot` is
"unknown" when GeckoTerminal has not checked. Its score runs from 0 to 100. */
export type TokenInfo = {
  name: string;
  symbol: string;
  /** The token's logo; null when it has none on an allowed host or CoinGecko marks it not safe for work. Unchecked
  unless the token is GT Verified. */
  imageUrl: string | null;
  coinId: string | null;
  gtScore: number | null;
  verified: boolean;
  holders: number | null;
  holderShares: { top10: number; next10: number; next20: number; rest: number } | null;
  honeypot: boolean | "unknown" | null;
  /** How far along a launchpad's bonding curve it is, for tokens that started on one; 100 once it graduated to a pool. */
  launchpadProgress: number | null;
  developerShare: number | null;
};

/** CoinGecko answers 404 for a token it does not index, which is an empty answer, not a failure; that gives null. */
export async function getTokenInfo(mint: string): Promise<TokenInfo | null> {
  "use cache";
  cacheLife("history");

  try {
    const { attributes } = (await coingecko<TokenInfoResponse>(`/onchain/networks/solana/tokens/${mint}/info`)).data;
    const shares = attributes.holders?.distribution_percentage;
    return {
      name: attributes.name,
      symbol: attributes.symbol,
      imageUrl: attributes.is_nsfw ? null : coinGeckoLogo(attributes.image?.small),
      coinId: attributes.coingecko_coin_id,
      gtScore: attributes.gt_score,
      verified: attributes.gt_verified === true,
      holders: attributes.holders?.count ?? null,
      holderShares: shares
        ? { top10: Number(shares.top_10), next10: Number(shares["11_20"]), next20: Number(shares["21_40"]), rest: Number(shares.rest) }
        : null,
      honeypot: attributes.is_honeypot,
      launchpadProgress: attributes.launchpad_details?.graduation_percentage ?? null,
      developerShare: numberOrNull(attributes.developer_holding_percentage),
    };
  } catch (error) {
    if (error instanceof UpstreamError && error.status === 404) return null;
    throw error;
  }
}

/** How many wallets hold the token, as CoinGecko last counted; null where unknown. */
export async function getTokenHolders(mint: string): Promise<number | null> {
  return (await getTokenInfo(mint))?.holders ?? null;
}

type TopHolder = { address: string; label: string | null; share: number; valueUsd: number | null };

type TopHoldersResponse = { data: { attributes: { holders: { address: string; label: string | null; percentage: string; value: string | null }[] } } };

/** The largest holders of a token, up to 40 on Solana, with their share of the supply in percent. */
export async function getTopHolders(mint: string, count: number): Promise<TopHolder[]> {
  "use cache";
  cacheLife("history");

  const { data } = await coingecko<TopHoldersResponse>(`/onchain/networks/solana/tokens/${mint}/top_holders`, { holders: count });
  return data.attributes.holders.map((holder) => ({
    address: holder.address,
    label: holder.label,
    share: Number(holder.percentage),
    valueUsd: numberOrNull(holder.value),
  }));
}

type CandlesResponse = { data: { attributes: { ohlcv_list: [number, number, number, number, number, number][] } } };

/** The token's daily closing price in USD over the last 30 days, oldest first. The last point is today's, still moving. */
export async function getTokenPriceHistory(mint: string): Promise<{ time: number; value: number }[]> {
  "use cache";
  cacheLife("history");

  const { data } = await coingecko<CandlesResponse>(`/onchain/networks/solana/tokens/${mint}/ohlcv/day`, {
    limit: 31,
    currency: "usd",
    include_empty_intervals: true,
  });
  return data.attributes.ohlcv_list.map(([time, , , , close]) => ({ time: time * 1000, value: close })).sort((a, b) => a.time - b.time);
}

type HoldersChartResponse = { data: { attributes: { token_holders_list: [string, number][] } } };

/** The holder count once a day over the last 30 days, oldest first. */
export async function getHolderHistory(mint: string): Promise<{ time: number; value: number }[]> {
  "use cache";
  cacheLife("history");

  const { data } = await coingecko<HoldersChartResponse>(`/onchain/networks/solana/tokens/${mint}/holders_chart`, { days: 30 });
  return data.attributes.token_holders_list.map(([time, count]) => ({ time: Date.parse(time), value: count })).sort((a, b) => a.time - b.time);
}
