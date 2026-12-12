import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/** A DeFi platform's own token, with the total value locked that CoinGecko lists for the platform. */
export type PlatformToken = {
  coinId: string;
  symbol: string;
  imageUrl: string;
  tvlUsd: number | null;
  marketCapUsd: number | null;
  /** Market cap ÷ TVL. Below 1, the token is valued at less than the money the platform holds. */
  marketCapToTvl: number | null;
  change24h: number | null;
};

type CoinResponse = {
  symbol: string;
  image: { small: string };
  market_data: {
    total_value_locked: { usd: number } | null;
    mcap_to_tvl_ratio: number | null;
    market_cap: { usd: number | null };
    price_change_percentage_24h: number | null;
  };
};

async function getPlatformToken(coinId: string): Promise<PlatformToken> {
  "use cache";
  cacheLife("market");

  const coin = await coingecko<CoinResponse>(`/coins/${encodeURIComponent(coinId)}`, {
    localization: false,
    tickers: false,
    community_data: false,
    developer_data: false,
    sparkline: false,
  });
  const data = coin.market_data;
  return {
    coinId,
    symbol: coin.symbol.toUpperCase(),
    imageUrl: coin.image.small,
    tvlUsd: data.total_value_locked?.usd ?? null,
    marketCapUsd: data.market_cap.usd || null,
    marketCapToTvl: data.mcap_to_tvl_ratio,
    change24h: data.price_change_percentage_24h,
  };
}

export async function getPlatformTokens(coinIds: string[]): Promise<Record<string, PlatformToken>> {
  const tokens = await Promise.all(coinIds.map(getPlatformToken));
  return Object.fromEntries(tokens.map((token) => [token.coinId, token]));
}
