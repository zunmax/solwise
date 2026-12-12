import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "@/server/coingecko/client";

const TICKERS_PER_PAGE = 250;

type DerivativeTicker = {
  market: string;
  symbol: string;
  coin_id: string | null;
  exchange_id: string;
  index: number | null;
  basis: number | null;
  funding_rate: number | null;
  open_interest: number | null;
  volume_24h: number | null;
};

export type PerpTicker = {
  venue: string;
  exchangeId: string;
  symbol: string;
  /** Percent per the symbol's own funding interval, which varies by venue and by symbol. */
  fundingRate: number;
  /** How far the perp trades above (positive) or below its index, in percent. */
  basisPercent: number | null;
  /** Price of one contract in its quote currency. Some contracts cover 1,000 tokens. */
  perpPrice: number | null;
  /** USD as CoinGecko reports it. Several venues come out at about half their own figure. */
  openInterestUsd: number;
  volume24hUsd: number;
};

/**
 * CoinGecko's `basis` is (index − last) / last, so its sign is the reverse of the usual premium. The perp price and the
 * premium are rebuilt from it and the full-precision index, because `price` is rounded to cents in USD. */
function readBasis(index: number | null, basis: number | null): { perpPrice: number | null; basisPercent: number | null } {
  if (index === null || basis === null || basis <= -100) return { perpPrice: null, basisPercent: null };
  return { perpPrice: index / (1 + basis / 100), basisPercent: -basis / (1 + basis / 100) };
}

/** Perpetuals traded in the last 24 hours for one coin, across every venue CoinGecko covers. */
export async function getPerpTickers(coinId: string): Promise<PerpTicker[]> {
  "use cache";
  cacheLife("prices");

  const rows = await coingecko<DerivativeTicker[]>("/derivatives", {
    coin_ids: coinId,
    contract_type: "perpetual",
    order: "open_interest_desc",
    per_page: TICKERS_PER_PAGE,
  });
  return rows
    .filter((row) => row.coin_id === coinId && row.funding_rate !== null)
    .map((row) => ({
      venue: row.market,
      exchangeId: row.exchange_id,
      symbol: row.symbol,
      fundingRate: row.funding_rate!,
      ...readBasis(row.index, row.basis),
      openInterestUsd: row.open_interest ?? 0,
      volume24hUsd: row.volume_24h ?? 0,
    }));
}
