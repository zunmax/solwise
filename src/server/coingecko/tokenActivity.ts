import "server-only";

import { cacheLife } from "next/cache";
import { getListedTokenPools, isPoolBase } from "@/server/lp/pools";
import { coingecko } from "./client";

/** Swaps of the token in its listed pools over one window, told from the token's side: a buy takes it out of a pool. */
export type SwapWindow = { hours: 6 | 24; buys: number; sells: number };

/** How the token traded across its listed pools: the swap counts over 6 and 24 hours, and the dollars traded in 24 hours. */
type SwapFlow = { pools: number; volume24hUsd: number; windows: SwapWindow[] };

/** Counts from the token's pool list, the one its exit liquidity is read from, so it costs no request of its own. */
export async function getSwapFlow(mint: string): Promise<SwapFlow> {
  const pools = await getListedTokenPools(mint);
  const windows = ([6, 24] as const).map((hours): SwapWindow => {
    let buys = 0;
    let sells = 0;
    for (const pool of pools) {
      const counts = pool.attributes.transactions[hours === 6 ? "h6" : "h24"];
      /** A pool counts from its base token's side, so where this token is the quote token, a pool buy sells it. */
      if (isPoolBase(pool, mint)) {
        buys += counts.buys;
        sells += counts.sells;
      } else {
        buys += counts.sells;
        sells += counts.buys;
      }
    }
    return { hours, buys, sells };
  });
  return { pools: pools.length, volume24hUsd: pools.reduce((sum, pool) => sum + Number(pool.attributes.volume_usd.h24), 0), windows };
}

/** The smallest floor for a large trade, and the largest: a token trading billions a day would otherwise list none. */
export const LARGE_TRADE_FLOOR_RANGE_USD = [10_000, 1_000_000] as const;
/** A trade counts as large at this share of the token's daily volume. */
const FLOOR_SHARE_OF_VOLUME = 0.01;

/** One percent of the day's volume, kept within the range and rounded down to 1, 2.5 or 5 times a power of ten. */
export function largeTradeFloor(volume24hUsd: number): number {
  const [lowest, highest] = LARGE_TRADE_FLOOR_RANGE_USD;
  const target = Math.min(highest, Math.max(lowest, volume24hUsd * FLOOR_SHARE_OF_VOLUME));
  const power = 10 ** Math.floor(Math.log10(target));
  const step = [5, 2.5, 1].find((multiple) => multiple * power <= target)!;
  return step * power;
}

export type LargeTrade = { id: string; time: number; side: "buy" | "sell"; amount: number; valueUsd: number; wallet: string };

type TradeRow = {
  attributes: {
    tx_hash: string;
    tx_from_address: string;
    block_timestamp: string;
    to_token_address: string;
    from_token_amount: string;
    to_token_amount: string;
    volume_in_usd: string;
  };
};

/** Swaps of the token worth at least `minUsd` over the last 7 days, newest first: one page of up to 300, so for a busy
token they can cover less than 7 days. CoinGecko leaves out trades it marks as anomalous. */
export async function getLargeTrades(mint: string, minUsd: number): Promise<LargeTrade[]> {
  "use cache";
  cacheLife("market");

  const { data } = await coingecko<{ data: TradeRow[] }>(`/onchain/networks/solana/tokens/${mint}/trades`, {
    trading_period: "7d",
    trade_volume_in_usd_greater_than: minUsd,
  });
  const trades = data.map(({ attributes }): LargeTrade => {
    const bought = attributes.to_token_address === mint;
    const side = bought ? "buy" : "sell";
    const amount = Number(bought ? attributes.to_token_amount : attributes.from_token_amount);
    return {
      /** One transaction can swap through several pools, so its hash alone can repeat. */
      id: `${attributes.tx_hash}:${side}:${amount}`,
      time: Date.parse(attributes.block_timestamp),
      side,
      amount,
      valueUsd: Number(attributes.volume_in_usd),
      wallet: attributes.tx_from_address,
    };
  });
  /** CoinGecko can list the same swap twice: same transaction, side and amount. */
  return [...new Map(trades.map((trade) => [trade.id, trade])).values()];
}
