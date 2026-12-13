import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "@/server/coingecko/client";
import { getVenueQuotes } from "@/server/coingecko/exchangeDepth";
import { getStablecoins, type Stablecoin } from "@/server/coingecko/listings";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { getFreshPrices } from "@/server/coingecko/prices";
import { logFailure, rethrowUnlessDataFailure } from "@/server/apiResponse";
import { getEvmPowers } from "@/server/tokenPowers/evm";
import { getSolanaPowers } from "@/server/tokenPowers/solana";
import { UNKNOWN_POWERS, type TokenPowers, type Unread } from "@/server/tokenPowers/types";

const DOLLAR_QUOTES = new Set(["USD", "USDT", "USDC"]);
const HISTORY_DAYS = 30;

export type StablecoinSummary = Stablecoin & { priceUsd: number | null; powersOnSolana: TokenPowers | null };
export type VenueSummary = { venues: { count: number; lowUsd: number; highUsd: number } | null; sellDepthUsd: number };
export type PricePoint = { time: number; priceUsd: number };
/** `powers` names why it was not read on chains Solwise cannot read or addresses without a contract. */
export type ChainPowers = { chain: string; address: string; powers: TokenPowers | Unread };

export type StablecoinDetail = StablecoinSummary &
  VenueSummary & { history: PricePoint[]; powersByChain: ChainPowers[] };

/** Issuer powers on Solana by coin id. Coins without a Solana mint are left out. */
/** How many coins answer `answer` for one issuer power, such as how many issuers can freeze tokens. */
export function countPowers(powers: Record<string, TokenPowers>, power: keyof TokenPowers, answer: "yes" | "unknown") {
  return Object.values(powers).filter((entry) => entry[power] === answer).length;
}

export async function getSolanaPowersByCoin(stablecoins: Stablecoin[]): Promise<Record<string, TokenPowers>> {
  const onSolana = stablecoins.filter((coin) => coin.addressByChain.solana);
  const powers = await getSolanaPowers(onSolana.map((coin) => coin.addressByChain.solana));
  return Object.fromEntries(onSolana.map((coin) => [coin.id, powers[coin.addressByChain.solana]]));
}

/** Value on Solana by coin id: the supply of its Solana mint at CoinGecko's onchain price. Coins without a Solana mint are left out. */
export async function getSolanaSupplyByCoin(stablecoins: Stablecoin[]): Promise<Record<string, number | null>> {
  const onSolana = stablecoins.filter((coin) => coin.addressByChain.solana);
  const tokens = await getOnchainTokens(onSolana.map((coin) => coin.addressByChain.solana));
  return Object.fromEntries(onSolana.map((coin) => [coin.id, tokens[coin.addressByChain.solana]?.solanaValueUsd ?? null]));
}

export async function getStablecoinSummaries(): Promise<StablecoinSummary[]> {
  const stablecoins = await getStablecoins();
  const [prices, powers] = await Promise.all([
    getFreshPrices(stablecoins.map((coin) => coin.id)),
    getSolanaPowersByCoin(stablecoins),
  ]);
  return stablecoins.map((coin) => ({
    ...coin,
    priceUsd: prices[coin.id]?.usd ?? null,
    powersOnSolana: powers[coin.id] ?? null,
  }));
}

/** Returns null when the id is not one of the tracked stablecoins. */
export async function findStablecoin(coinId: string): Promise<Stablecoin | null> {
  return (await getStablecoins()).find((coin) => coin.id === coinId) ?? null;
}

export async function getStablecoinHistory(coinId: string): Promise<PricePoint[]> {
  "use cache";
  cacheLife("history");

  const { prices } = await coingecko<{ prices: [number, number][] }>(
    `/coins/${encodeURIComponent(coinId)}/market_chart`,
    { vs_currency: "usd", days: HISTORY_DAYS },
  );
  return prices.map(([time, priceUsd]) => ({ time, priceUsd }));
}

export async function getVenueSummary(coinId: string): Promise<VenueSummary> {
  const quotes = await getVenueQuotes(coinId);
  const dollarPrices = quotes.filter((quote) => DOLLAR_QUOTES.has(quote.quotedIn)).map((quote) => quote.priceUsd);
  return {
    venues: dollarPrices.length
      ? { count: dollarPrices.length, lowUsd: Math.min(...dollarPrices), highUsd: Math.max(...dollarPrices) }
      : null,
    sellDepthUsd: quotes.reduce((total, quote) => total + quote.sellDepthUsd, 0),
  };
}

/** A chain whose endpoint fails shows every power as unknown; the other chains still load. */
async function readChainPowers(chain: string, address: string): Promise<TokenPowers | Unread> {
  try {
    return await getEvmPowers(chain, address);
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return UNKNOWN_POWERS;
  }
}

export async function getPowersByChain(coin: Stablecoin): Promise<ChainPowers[]> {
  const solanaPowers = await getSolanaPowersByCoin([coin]);
  return Promise.all(
    Object.entries(coin.addressByChain).map(async ([chain, address]) => {
      if (chain === "solana") return { chain, address, powers: solanaPowers[coin.id] ?? UNKNOWN_POWERS };
      return { chain, address, powers: await readChainPowers(chain, address) };
    }),
  );
}

function solanaEntryPowers(entries: ChainPowers[]): TokenPowers | null {
  const powers = entries.find((entry) => entry.chain === "solana")?.powers;
  return typeof powers === "object" ? powers : null;
}

/** Returns null when the id is not one of the tracked stablecoins. */
export async function getStablecoinDetail(coinId: string): Promise<StablecoinDetail | null> {
  const coin = await findStablecoin(coinId);
  if (!coin) return null;

  const [prices, venueSummary, history, powersByChain] = await Promise.all([
    getFreshPrices([coin.id]),
    getVenueSummary(coinId),
    getStablecoinHistory(coinId),
    getPowersByChain(coin),
  ]);
  return {
    ...coin,
    priceUsd: prices[coin.id]?.usd ?? null,
    powersOnSolana: solanaEntryPowers(powersByChain),
    ...venueSummary,
    history,
    powersByChain,
  };
}
