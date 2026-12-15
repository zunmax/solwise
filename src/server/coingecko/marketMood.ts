import "server-only";

import { cacheLife } from "next/cache";
import { coingecko, coinGeckoLogo } from "./client";

const MOVERS_SHOWN = 10;
const SOLANA_MOVER_MIN_VOLUME_USD = 50_000;
/** Tiny categories swing by thousands of percent, so the sector view leaves out anything smaller. */
const SECTOR_MIN_MARKET_CAP_USD = 100_000_000;
const SECTORS_SHOWN = 8;
const NEWS_SHOWN = 8;
const FEAR_GREED_DAYS = 30;

export type Sentiment = "extreme_fear" | "fear" | "neutral" | "greed" | "extreme_greed";

type GlobalMarket = {
  marketCapUsd: number;
  /** Percent over the last 24 hours. */
  change24h: number;
  volumeUsd: number;
  /** Percent of the whole market's value; null when CoinGecko leaves the coin out of `market_cap_percentage`. */
  btcDominance: number | null;
  ethDominance: number | null;
  fearGreed: { value: number; sentiment: Sentiment } | null;
};

type Mover = { id: string; symbol: string; name: string; imageUrl: string | null; priceUsd: number; change24h: number };
export type Sector = { id: string; name: string; marketCapUsd: number; change24h: number };
export type NewsItem = { title: string; url: string; source: string; postedAt: string };

type GlobalResponse = {
  data: {
    total_market_cap: { usd: number };
    total_volume: { usd: number };
    market_cap_percentage: Record<string, number>;
    market_cap_change_percentage_24h_usd: number;
    fear_and_greed_index?: { value: number; sentiment: Sentiment } | null;
  };
};

/** Headline numbers come from `/global` only; the market cap chart lags it by about two hours. */
export async function getGlobalMarket(): Promise<GlobalMarket> {
  "use cache";
  cacheLife("market");

  const { data } = await coingecko<GlobalResponse>("/global");
  return {
    marketCapUsd: data.total_market_cap.usd,
    change24h: data.market_cap_change_percentage_24h_usd,
    volumeUsd: data.total_volume.usd,
    btcDominance: data.market_cap_percentage.btc ?? null,
    ethDominance: data.market_cap_percentage.eth ?? null,
    fearGreed: data.fear_and_greed_index ?? null,
  };
}

/** Daily Fear & Greed values, 0 to 100. The latest point is usually a day behind `/global`. */
export async function getFearGreedHistory(): Promise<{ time: number; value: number }[]> {
  "use cache";
  cacheLife("market");

  const { fear_and_greed } = await coingecko<{ fear_and_greed: [number, number, string][] }>("/global/fear_and_greed_chart", {
    days: FEAR_GREED_DAYS,
  });
  return fear_and_greed.map(([time, value]) => ({ time, value }));
}

type TrendingResponse = {
  coins: {
    item: {
      id: string;
      symbol: string;
      name: string;
      small: string;
      market_cap_rank: number | null;
      data: { price: number; price_change_percentage_24h: Record<string, number> };
    };
  }[];
};

type TrendingCoin = { id: string; symbol: string; name: string; imageUrl: string | null; rank: number | null; priceUsd: number; change24h: number | null };

export async function getTrendingCoins(): Promise<TrendingCoin[]> {
  "use cache";
  cacheLife("market");

  const { coins } = await coingecko<TrendingResponse>("/search/trending");
  return coins.map(({ item }) => ({
    id: item.id,
    symbol: item.symbol.toUpperCase(),
    name: item.name,
    imageUrl: coinGeckoLogo(item.small),
    rank: item.market_cap_rank,
    priceUsd: item.data.price,
    change24h: item.data.price_change_percentage_24h.usd ?? null,
  }));
}

type MarketRow = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number | null;
  price_change_percentage_24h_in_currency: number | null;
};

/** `/coins/markets` cannot sort by price change, so Solana movers come from megafilter, which can. */
async function getSolanaMovers(order: "price_change_percentage_24h_desc" | "price_change_percentage_24h_asc"): Promise<Mover[]> {
  "use cache";
  cacheLife("market");

  const rows = await coingecko<MarketRow[]>("/coins/megafilter", {
    vs_currency: "usd",
    category: "solana-ecosystem",
    order,
    price_change_percentage: "24h",
    volume_usd_min: SOLANA_MOVER_MIN_VOLUME_USD,
  });
  return rows
    .filter((row) => row.current_price !== null && row.price_change_percentage_24h_in_currency !== null)
    .slice(0, MOVERS_SHOWN)
    .map((row) => ({
      id: row.id,
      symbol: row.symbol.toUpperCase(),
      name: row.name,
      imageUrl: coinGeckoLogo(row.image),
      priceUsd: row.current_price!,
      change24h: row.price_change_percentage_24h_in_currency!,
    }));
}

export async function getSolanaGainersLosers(): Promise<{ gainers: Mover[]; losers: Mover[] }> {
  const [gainers, losers] = await Promise.all([
    getSolanaMovers("price_change_percentage_24h_desc"),
    getSolanaMovers("price_change_percentage_24h_asc"),
  ]);
  return { gainers, losers };
}

type CategoryRow = { id: string; name: string; market_cap: number | null; market_cap_change_24h: number | null };

/** The categories that rose most and fell most in 24 hours, among those worth at least $100M; each list holds only its own direction. */
export async function getSectors(): Promise<{ up: Sector[]; down: Sector[] }> {
  "use cache";
  cacheLife("market");

  const rows = await coingecko<CategoryRow[]>("/coins/categories", { order: "market_cap_change_24h_desc" });
  const sectors = rows
    .filter((row) => (row.market_cap ?? 0) >= SECTOR_MIN_MARKET_CAP_USD && row.market_cap_change_24h !== null)
    .map((row) => ({ id: row.id, name: row.name, marketCapUsd: row.market_cap!, change24h: row.market_cap_change_24h! }))
    .sort((a, b) => b.change24h - a.change24h);
  return {
    up: sectors.filter((sector) => sector.change24h > 0).slice(0, SECTORS_SHOWN),
    down: sectors.filter((sector) => sector.change24h < 0).slice(-SECTORS_SHOWN).reverse(),
  };
}

type NewsRow = { title: string; url: string; source_name: string; posted_at: string };

/** Solana news only. Articles belong to their publishers, so the page links out and names the source. */
export async function getSolanaNews(): Promise<NewsItem[]> {
  "use cache";
  cacheLife("market");

  const rows = await coingecko<NewsRow[]>("/news", { coin_id: "solana", type: "news" });
  /** The feed can list one article twice. Only https links are kept, since each becomes a link on the page. */
  const unique = [...new Map(rows.filter((row) => row.url.startsWith("https://")).map((row) => [row.url, row])).values()];
  return unique.slice(0, NEWS_SHOWN).map((row) => ({ title: row.title, url: row.url, source: row.source_name, postedAt: row.posted_at }));
}
