import "server-only";

import { cacheLife } from "next/cache";
import { logFailure, rethrowUnlessDataFailure } from "@/server/apiResponse";
import { readJson } from "@/server/http";
import type { PerpTicker } from "./perps";

/** Binance pays every 8 hours unless its fundingInfo list names another interval for the symbol. */
const BINANCE_DEFAULT_HOURS = 8;
/** These venues settle funding every hour for every market. */
const HOURLY_VENUES = new Set(["hyperliquid", "dydx_chain"]);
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
 * per symbol, so it is read from each venue. Tickers from venues Bagcheck cannot confirm are absent. */
export async function getFundingIntervals(tickers: PerpTicker[]): Promise<Record<string, number>> {
  const needs = (exchangeId: string) => tickers.some((ticker) => ticker.exchangeId === exchangeId);
  const okxInstruments = tickers.filter((ticker) => ticker.exchangeId === "okex_swap").map((ticker) => ticker.symbol);
  const none: Record<string, number> = {};
  const [binance, bybit, okx] = await Promise.all([
    needs("binance_futures") ? orWhenUnavailable(getBinanceIntervals(), none) : none,
    needs("bybit") ? orWhenUnavailable(getBybitIntervals(), none) : none,
    Promise.all(okxInstruments.map((instrument) => orWhenUnavailable(getOkxInterval(instrument), null))),
  ]);
  const okxByInstrument = Object.fromEntries(okxInstruments.map((instrument, index) => [instrument, okx[index]]));

  const intervals: Record<string, number> = {};
  for (const ticker of tickers) {
    const key = `${ticker.exchangeId}:${ticker.symbol}`;
    let hours: number | null | undefined;
    if (HOURLY_VENUES.has(ticker.exchangeId)) hours = 1;
    /** Coin-margined Binance symbols such as SOLUSD_PERP are not in fundingInfo, so their interval is unknown. */
    else if (ticker.exchangeId === "binance_futures" && !ticker.symbol.includes("_")) hours = binance[ticker.symbol] ?? BINANCE_DEFAULT_HOURS;
    else if (ticker.exchangeId === "bybit") hours = bybit[ticker.symbol];
    else if (ticker.exchangeId === "okex_swap") hours = okxByInstrument[ticker.symbol];
    if (hours && hours > 0) intervals[key] = hours;
  }
  return intervals;
}
