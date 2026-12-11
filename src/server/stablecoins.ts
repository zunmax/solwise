import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "@/server/coingecko/client";
import { getVenueQuotes } from "@/server/coingecko/exchangeDepth";
import { getStablecoins, type Stablecoin } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { EVM_RPC_URLS } from "@/server/config";
import { getEvmPowers } from "@/server/tokenPowers/evm";
import { getSolanaPowers } from "@/server/tokenPowers/solana";
import { UNKNOWN_POWERS, type TokenPowers } from "@/server/tokenPowers/types";

const DOLLAR_QUOTES = new Set(["USD", "USDT", "USDC"]);
const HISTORY_DAYS = 30;

export type StablecoinSummary = Stablecoin & { priceUsd: number | null; powersOnSolana: TokenPowers | null };

export type StablecoinDetail = StablecoinSummary & {
  venues: { count: number; lowUsd: number; highUsd: number } | null;
  sellDepthUsd: number;
  history: { time: number; priceUsd: number }[];
  powersByChain: { chain: string; address: string; powers: TokenPowers }[];
};

export async function getStablecoinSummaries(): Promise<StablecoinSummary[]> {
  const stablecoins = await getStablecoins();
  const mints = stablecoins.flatMap((coin) => coin.addressByChain.solana ?? []);
  const [prices, powers] = await Promise.all([
    getFreshPrices(stablecoins.map((coin) => coin.id)),
    getSolanaPowers(mints),
  ]);
  return stablecoins.map((coin) => ({
    ...coin,
    priceUsd: prices[coin.id]?.usd ?? null,
    powersOnSolana: coin.addressByChain.solana ? powers[coin.addressByChain.solana] : null,
  }));
}

async function getHistory(coinId: string): Promise<StablecoinDetail["history"]> {
  "use cache";
  cacheLife("history");

  const { prices } = await coingecko<{ prices: [number, number][] }>(
    `/coins/${encodeURIComponent(coinId)}/market_chart`,
    { vs_currency: "usd", days: HISTORY_DAYS },
  );
  return prices.map(([time, priceUsd]) => ({ time, priceUsd }));
}

function getPowersByChain(coin: StablecoinSummary): Promise<StablecoinDetail["powersByChain"]> {
  return Promise.all(
    Object.entries(coin.addressByChain).map(async ([chain, address]) => {
      if (chain === "solana") return { chain, address, powers: coin.powersOnSolana ?? UNKNOWN_POWERS };
      const powers = chain in EVM_RPC_URLS ? await getEvmPowers(chain, address) : UNKNOWN_POWERS;
      return { chain, address, powers };
    }),
  );
}

/** Returns null when the id is not one of the tracked stablecoins. */
export async function getStablecoinDetail(coinId: string): Promise<StablecoinDetail | null> {
  const coin = (await getStablecoinSummaries()).find((summary) => summary.id === coinId);
  if (!coin) return null;

  const [quotes, history, powersByChain] = await Promise.all([
    getVenueQuotes(coinId),
    getHistory(coinId),
    getPowersByChain(coin),
  ]);
  const dollarPrices = quotes.filter((quote) => DOLLAR_QUOTES.has(quote.quotedIn)).map((quote) => quote.priceUsd);
  return {
    ...coin,
    venues: dollarPrices.length
      ? { count: dollarPrices.length, lowUsd: Math.min(...dollarPrices), highUsd: Math.max(...dollarPrices) }
      : null,
    sellDepthUsd: quotes.reduce((total, quote) => total + quote.sellDepthUsd, 0),
    history,
    powersByChain,
  };
}
