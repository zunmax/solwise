import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/** One token's trading record in a wallet, in US dollars. `unrealizedUsd` is null when the token is no longer held. */
export type TokenPnl = {
  mint: string;
  symbol: string;
  name: string;
  realizedUsd: number;
  unrealizedUsd: number | null;
  averageBuyUsd: number | null;
  boughtUsd: number;
  soldUsd: number;
};

export type WalletPnl = { realizedUsd: number; unrealizedUsd: number; tokens: TokenPnl[] };

type PnlResponse = {
  data: {
    attributes: {
      total_realized_pnl_usd: string;
      total_unrealized_pnl_usd: string;
      token_stats: {
        address: string;
        symbol: string;
        name: string;
        realized_pnl_usd: string;
        unrealized_pnl_usd: string | null;
        average_buy_price_usd: string | null;
        total_buy_usd: string;
        total_sell_usd: string;
      }[];
    };
  };
};

/** CoinGecko lists up to 300 tokens per page; more than that in one wallet is rare enough to leave out. */
const TOKENS_READ = 300;

const numberOrNull = (text: string | null) => (text === null || text === "" ? null : Number(text));

/**
 * Profit and loss of every token the wallet traded on Solana, all time, as CoinGecko works it out from the wallet's
 * swaps: realized on what was sold, unrealized on what is still held, at today's price. */
export async function getWalletPnl(address: string): Promise<WalletPnl> {
  "use cache";
  cacheLife("wallet");

  const { attributes } = (
    await coingecko<PnlResponse>(`/onchain/wallets/${address}/pnl`, { networks: "solana", per_page: TOKENS_READ, sort: "realized_pnl_usd_desc" })
  ).data;
  return {
    realizedUsd: Number(attributes.total_realized_pnl_usd),
    unrealizedUsd: Number(attributes.total_unrealized_pnl_usd),
    tokens: attributes.token_stats.map((token) => ({
      mint: token.address,
      symbol: token.symbol,
      name: token.name,
      realizedUsd: Number(token.realized_pnl_usd),
      unrealizedUsd: numberOrNull(token.unrealized_pnl_usd),
      averageBuyUsd: numberOrNull(token.average_buy_price_usd),
      boughtUsd: Number(token.total_buy_usd),
      soldUsd: Number(token.total_sell_usd),
    })),
  };
}
