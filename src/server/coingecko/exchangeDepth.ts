import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

const MAX_SPREAD_PERCENT = 2;
const MAX_VOLUME_TO_DEPTH = 100;

type Ticker = {
  target: string;
  market: { name: string };
  converted_last: { usd?: number };
  converted_volume: { usd?: number };
  cost_to_move_down_usd: number | null;
  bid_ask_spread_percentage: number | null;
  is_anomaly: boolean;
  is_stale: boolean;
};

export type VenueQuote = { venue: string; priceUsd: number; sellDepthUsd: number; quotedIn: string };

/** A book with far more volume than depth is treated as printed volume and left out. */
function isUsable(ticker: Ticker): boolean {
  const depth = ticker.cost_to_move_down_usd ?? 0;
  return (
    !ticker.is_anomaly &&
    !ticker.is_stale &&
    ticker.converted_last.usd !== undefined &&
    (ticker.bid_ask_spread_percentage ?? Infinity) < MAX_SPREAD_PERCENT &&
    depth > 0 &&
    (ticker.converted_volume.usd ?? 0) / depth < MAX_VOLUME_TO_DEPTH
  );
}

/** Reads the 100 most traded markets of a coin. `sellDepthUsd` is what can be sold before the price falls 2%. */
export async function getVenueQuotes(coinId: string): Promise<VenueQuote[]> {
  "use cache";
  cacheLife("depth");

  const { tickers } = await coingecko<{ tickers: Ticker[] }>(`/coins/${encodeURIComponent(coinId)}/tickers`, {
    depth: true,
    order: "volume_desc",
  });
  return tickers.filter(isUsable).map((ticker) => ({
    venue: ticker.market.name,
    priceUsd: ticker.converted_last.usd!,
    sellDepthUsd: ticker.cost_to_move_down_usd!,
    quotedIn: ticker.target,
  }));
}
