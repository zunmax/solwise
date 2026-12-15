import "server-only";

import { cacheLife } from "next/cache";
import { coingecko, coinGeckoLogo } from "./client";

/** A coin's page on CoinGecko: market figures, the total value locked of the platform it belongs to, and any warning. */
export type CoinDetails = {
  coinId: string;
  symbol: string;
  imageUrl: string | null;
  tvlUsd: number | null;
  marketCapUsd: number | null;
  /** Market cap ÷ TVL. Below 1, the token is valued at less than the money the platform holds. */
  marketCapToTvl: number | null;
  change24h: number | null;
  /** The highest and lowest prices on record; `changePercent` is how far today's price sits from each. */
  allTimeHigh: PriceRecord | null;
  allTimeLow: PriceRecord | null;
  /** Market cap ÷ fully diluted value, in percent: the share of the full supply that trades today. */
  circulatingShare: number | null;
  /** CoinGecko's own warning on the coin, such as a security scan finding or a migration; null when there is none. */
  notice: string | null;
};

type PriceRecord = { priceUsd: number; time: number; changePercent: number };

type UsdField<T> = { usd?: T } | null;

type CoinResponse = {
  symbol: string;
  image: { small: string };
  public_notice: string | null;
  additional_notices: string[] | null;
  market_data: {
    total_value_locked: { usd: number } | null;
    mcap_to_tvl_ratio: number | null;
    market_cap: { usd: number | null } | null;
    price_change_percentage_24h: number | null;
    ath: UsdField<number>;
    ath_date: UsdField<string>;
    ath_change_percentage: UsdField<number>;
    atl: UsdField<number>;
    atl_date: UsdField<string>;
    atl_change_percentage: UsdField<number>;
    market_cap_fdv_ratio: number | null;
  };
};

function priceRecord(price: UsdField<number>, date: UsdField<string>, change: UsdField<number>): PriceRecord | null {
  if (price?.usd == null || !date?.usd || change?.usd == null) return null;
  return { priceUsd: price.usd, time: Date.parse(date.usd), changePercent: change.usd };
}

/** CoinGecko writes notices as HTML; the page shows them as plain text. */
const plainText = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function getCoinDetail(coinId: string): Promise<CoinDetails> {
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
  const notice = coin.public_notice || coin.additional_notices?.[0] || null;
  return {
    coinId,
    symbol: coin.symbol.toUpperCase(),
    imageUrl: coinGeckoLogo(coin.image.small),
    tvlUsd: data.total_value_locked?.usd ?? null,
    marketCapUsd: data.market_cap?.usd || null,
    marketCapToTvl: data.mcap_to_tvl_ratio,
    change24h: data.price_change_percentage_24h,
    allTimeHigh: priceRecord(data.ath, data.ath_date, data.ath_change_percentage),
    allTimeLow: priceRecord(data.atl, data.atl_date, data.atl_change_percentage),
    /** A ratio of 0 would mean none of it trades, which only a missing market cap produces. */
    circulatingShare: data.market_cap_fdv_ratio ? data.market_cap_fdv_ratio * 100 : null,
    notice: notice ? plainText(notice) : null,
  };
}

export async function getCoinDetails(coinIds: string[]): Promise<Record<string, CoinDetails>> {
  const coins = await Promise.all([...new Set(coinIds)].map(getCoinDetail));
  return Object.fromEntries(coins.map((coin) => [coin.coinId, coin]));
}
