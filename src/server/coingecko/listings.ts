import "server-only";

import { cacheLife } from "next/cache";
import { coingecko, coinGeckoLogo } from "./client";

export const STABLECOIN_COUNT = 30;
const WELL_KNOWN_COIN_COUNT = 250;

type Market = { id: string; symbol: string; name: string; image: string; market_cap: number | null };
type ListedCoin = { id: string; platforms: Record<string, string> };

export type Stablecoin = {
  id: string;
  symbol: string;
  name: string;
  imageUrl: string | null;
  marketCapUsd: number | null;
  /** Contract address by CoinGecko asset platform id, such as "solana" or "ethereum". */
  addressByChain: Record<string, string>;
};

/** Contract addresses by coin id. The full list is several megabytes, so callers pass the ids they need, sorted, so
the same set in another order reuses the cached entry. */
async function getAddresses(coinIds: string[]): Promise<Record<string, Record<string, string>>> {
  "use cache";
  cacheLife("listings");

  const wanted = new Set(coinIds);
  const coins = await coingecko<ListedCoin[]>("/coins/list", { include_platform: true });
  return Object.fromEntries(
    coins
      .filter((coin) => wanted.has(coin.id))
      .map((coin) => [
        coin.id,
        Object.fromEntries(Object.entries(coin.platforms).filter(([chain, address]) => chain && address)),
      ]),
  );
}

/** The largest stablecoins with their market caps, which move with supply, so they refresh as market data does; their
addresses come from the coin list, cached for longer. */
export async function getStablecoins(): Promise<Stablecoin[]> {
  "use cache";
  cacheLife("market");

  const markets = await coingecko<Market[]>("/coins/markets", {
    vs_currency: "usd",
    category: "stablecoins",
    order: "market_cap_desc",
    per_page: STABLECOIN_COUNT,
  });
  const addresses = await getAddresses(markets.map((market) => market.id).sort());
  return markets.map((market) => ({
    id: market.id,
    symbol: market.symbol.toUpperCase(),
    name: market.name,
    imageUrl: coinGeckoLogo(market.image),
    marketCapUsd: market.market_cap,
    addressByChain: addresses[market.id] ?? {},
  }));
}

/** The Solana mint of every coin that has one (about 440 KB, against 3.8 MB for the whole list), so every Solana lookup
shares one download of the list instead of one per set of ids. */
async function getSolanaMintIndex(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("listings");

  const coins = await coingecko<ListedCoin[]>("/coins/list", { include_platform: true });
  return Object.fromEntries(coins.flatMap((coin) => (coin.platforms.solana ? [[coin.id, coin.platforms.solana]] : [])));
}

/** Solana mint addresses by coin id, from CoinGecko's platform list. Coins without a Solana mint are left out. */
export async function getSolanaMints(coinIds: string[]): Promise<Record<string, string>> {
  const index = await getSolanaMintIndex();
  return Object.fromEntries(coinIds.flatMap((id) => (index[id] ? [[id, index[id]]] : [])));
}

/** Coin ids of stablecoins that follow the US dollar, as CoinGecko categorises them; euro and other pegs are left out. */
export async function getDollarStablecoinIds(): Promise<string[]> {
  "use cache";
  cacheLife("listings");

  const markets = await coingecko<Market[]>("/coins/markets", {
    vs_currency: "usd",
    category: "usd-stablecoin",
    order: "market_cap_desc",
    per_page: 250,
  });
  return markets.map((market) => market.id);
}

/** Upper-case symbols of the largest coins, used to spot unlisted tokens that borrow a known symbol. */
export async function getWellKnownSymbols(): Promise<string[]> {
  "use cache";
  cacheLife("listings");

  const markets = await coingecko<Market[]>("/coins/markets", {
    vs_currency: "usd",
    order: "market_cap_desc",
    per_page: WELL_KNOWN_COIN_COUNT,
  });
  return [...new Set(markets.map((market) => market.symbol.toUpperCase()))];
}
