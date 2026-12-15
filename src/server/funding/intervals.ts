import "server-only";

import { cacheLife } from "next/cache";
import { logFailure, rethrowUnlessDataFailure } from "@/server/dataFailure";
import { readJson } from "@/server/http";
import type { PerpTicker } from "./perps";

/** Binance pays every 8 hours unless its fundingInfo list names another interval for the symbol. */
const BINANCE_DEFAULT_HOURS = 8;
/**
 * These venues settle funding every hour for every market. Phoenix and Pacifica, both on Solana, pay one eighth of an
 * 8-hour rate each hour, per their docs, and CoinGecko reports that hourly figure. */
const HOURLY_VENUES = new Set(["hyperliquid", "dydx_chain", "phoenix", "pacifica"]);
const HOUR_MS = 3_600_000;

async function getBinanceIntervals(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("history");

  const rows = await readJson<{ symbol: string; fundingIntervalHours: number }[]>(
    "Binance",
    "https://fapi.binance.com/fapi/v1/fundingInfo",
  );
  return Object.fromEntries(rows.map((row) => [row.symbol, row.fundingIntervalHours]));
}

async function getBybitIntervals(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("history");

  const { result } = await readJson<{ result: { list: { symbol: string; fundingIntervalHour: string }[] } }>(
    "Bybit",
    "https://api.bybit.com/v5/market/tickers?category=linear",
  );
  return Object.fromEntries(result.list.map((row) => [row.symbol, Number(row.fundingIntervalHour)]));
}

async function getOkxInterval(instrument: string): Promise<number | null> {
  "use cache";
  cacheLife("history");

  const { data } = await readJson<{ data: { fundingTime: string; prevFundingTime: string }[] }>(
    "OKX",
    `https://www.okx.com/api/v5/public/funding-rate?instId=${encodeURIComponent(instrument)}`,
  );
  const [row] = data;
  return row ? (Number(row.fundingTime) - Number(row.prevFundingTime)) / HOUR_MS : null;
}

async function getGateInterval(contract: string): Promise<number | null> {
  "use cache";
  cacheLife("history");

  const { funding_interval } = await readJson<{ funding_interval: number }>(
    "Gate",
    `https://api.gateio.ws/api/v4/futures/usdt/contracts/${encodeURIComponent(contract)}`,
  );
  return funding_interval / 3600;
}

/** CoinGecko lists Bitget USDT perps as SOLUSDT_UMCBL; Bitget's API calls the same market SOLUSDT. */
async function getBitgetInterval(symbol: string): Promise<number | null> {
  "use cache";
  cacheLife("history");

  const { data } = await readJson<{ data: { fundingRateInterval: string }[] }>(
    "Bitget",
    `https://api.bitget.com/api/v2/mix/market/current-fund-rate?symbol=${encodeURIComponent(symbol.replace(/_UMCBL$/, ""))}&productType=usdt-futures`,
  );
  return data[0] ? Number(data[0].fundingRateInterval) : null;
}

async function getWhitebitIntervals(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("history");

  const { result } = await readJson<{ result: { ticker_id: string; funding_interval_minutes: number }[] }>(
    "WhiteBIT",
    "https://whitebit.com/api/v4/public/futures",
  );
  return Object.fromEntries(result.map((row) => [row.ticker_id, row.funding_interval_minutes / 60]));
}

/** Venues read one market at a time, with the CoinGecko symbols each can answer for. */
const PER_SYMBOL_VENUES: Record<string, { accepts: (symbol: string) => boolean; read: (symbol: string) => Promise<number | null> }> = {
  okex_swap: { accepts: () => true, read: getOkxInterval },
  gate_futures: { accepts: (symbol) => symbol.endsWith("_USDT"), read: getGateInterval },
  bitget_futures: { accepts: (symbol) => symbol.endsWith("USDT_UMCBL"), read: getBitgetInterval },
};

/** A venue that blocks or fails leaves only its own tickers without an interval. */
async function orWhenUnavailable<T>(load: Promise<T>, unavailable: T): Promise<T> {
  try {
    return await load;
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return unavailable;
  }
}

/**
 * Funding interval in hours for each ticker, keyed by `exchangeId:symbol`. CoinGecko gives no interval and venues set it
 * per symbol, so it is read from each venue. Tickers from venues Solwise cannot confirm are absent. */
export async function getFundingIntervals(tickers: PerpTicker[]): Promise<Record<string, number>> {
  const needs = (exchangeId: string) => tickers.some((ticker) => ticker.exchangeId === exchangeId);
  const keyOf = (ticker: PerpTicker) => `${ticker.exchangeId}:${ticker.symbol}`;
  const perSymbol = tickers.filter((ticker) => PER_SYMBOL_VENUES[ticker.exchangeId]?.accepts(ticker.symbol));
  const none: Record<string, number> = {};
  const [binance, bybit, whitebit, perSymbolHours] = await Promise.all([
    needs("binance_futures") ? orWhenUnavailable<Record<string, number> | null>(getBinanceIntervals(), null) : null,
    needs("bybit") ? orWhenUnavailable(getBybitIntervals(), none) : none,
    needs("whitebit_futures") ? orWhenUnavailable(getWhitebitIntervals(), none) : none,
    Promise.all(perSymbol.map((ticker) => orWhenUnavailable(PER_SYMBOL_VENUES[ticker.exchangeId].read(ticker.symbol), null))),
  ]);
  const perSymbolByKey = Object.fromEntries(perSymbol.map((ticker, index) => [keyOf(ticker), perSymbolHours[index]]));

  const intervals: Record<string, number> = {};
  for (const ticker of tickers) {
    const key = keyOf(ticker);
    let hours: number | null | undefined = perSymbolByKey[key];
    if (HOURLY_VENUES.has(ticker.exchangeId)) hours = 1;
    /**
     * Coin-margined Binance symbols such as SOLUSD_PERP are not in fundingInfo, so their interval is unknown. The 8-hour
     * default holds only for a symbol missing from a list that loaded: without the list, 4-hour symbols would read as 8. */
    else if (ticker.exchangeId === "binance_futures" && !ticker.symbol.includes("_")) hours = binance ? (binance[ticker.symbol] ?? BINANCE_DEFAULT_HOURS) : null;
    else if (ticker.exchangeId === "bybit") hours = bybit[ticker.symbol];
    else if (ticker.exchangeId === "whitebit_futures") hours = whitebit[ticker.symbol];
    if (hours && hours > 0) intervals[key] = hours;
  }
  return intervals;
}
