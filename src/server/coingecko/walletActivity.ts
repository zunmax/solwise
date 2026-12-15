import "server-only";

import { cacheLife } from "next/cache";
import { shortAddress } from "@/lib/format";
import { SOL_MINT } from "@/server/config";
import { coingecko } from "./client";
import { getOnchainTokens } from "./onchainTokens";

/** CoinGecko reads at most 30 days of a wallet's history in one request. */
export const ACTIVITY_DAYS = 30;
/** CoinGecko answers 400 to a window ending even seconds past its own clock, so the window ends this long ago. */
const WINDOW_END_LAG_SECONDS = 60;
const ROWS_READ = 100;
/** The address CoinGecko reports native SOL transfers under; they are priced as wrapped SOL. */
const NATIVE_SOL = "11111111111111111111111111111111";
/** Transfers worth less than this are dust, such as the fractions of SOL a transaction moves to pay rent. */
const DUST_USD = 1;

type Page<T> = { data: { attributes: T }[] };

type SwapRow = {
  tx_hash: string;
  block_timestamp: string;
  from_token_address: string;
  to_token_address: string;
  from_token_amount: string;
  to_token_amount: string;
  volume_in_usd: string | null;
};

type TransferRow = {
  tx_hash: string;
  block_timestamp: string;
  direction: "in" | "out";
  token_address: string;
  amount: string;
  symbol: string | null;
  from_address: string;
  to_address: string;
};

export type TokenAmount = { symbol: string; amount: number };
export type WalletSwap = { id: string; time: number; sold: TokenAmount; bought: TokenAmount; valueUsd: number | null };
export type WalletTransfer = { id: string; time: number; direction: "in" | "out"; moved: TokenAmount; valueUsd: number | null; counterparty: string };
export type WalletActivity = { swaps: WalletSwap[]; transfers: WalletTransfer[] };

async function readActivity<T>(address: string, kind: "trades" | "transfers"): Promise<Page<T>> {
  "use cache";
  cacheLife("wallet");

  const to = Math.floor(Date.now() / 1000) - WINDOW_END_LAG_SECONDS;
  return coingecko<Page<T>>(`/onchain/networks/solana/wallets/${address}/${kind}`, {
    per_page: ROWS_READ,
    from: to - ACTIVITY_DAYS * 86_400,
    to,
  });
}

const priceMint = (address: string) => (address === NATIVE_SOL ? SOL_MINT : address);

/**
 * The wallet's latest 100 swaps and transfers over the last 30 days, newest first. Swaps name their tokens from CoinGecko's onchain
 * data; transfers are valued at today's price. A transfer inside a listed swap's transaction is one leg of that swap,
 * so it is left out, as are dust transfers. */
export async function getWalletActivity(address: string): Promise<WalletActivity> {
  const [swapPage, transferPage] = await Promise.all([readActivity<SwapRow>(address, "trades"), readActivity<TransferRow>(address, "transfers")]);
  const swapRows = swapPage.data.map(({ attributes }) => attributes);
  const transferRows = transferPage.data.map(({ attributes }) => attributes);
  const tokens = await getOnchainTokens([
    ...swapRows.flatMap((row) => [row.from_token_address, row.to_token_address]),
    ...transferRows.map((row) => priceMint(row.token_address)),
  ]);
  const symbolOf = (mint: string) => tokens[mint]?.symbol ?? shortAddress(mint);

  const swaps = swapRows.map(
    (row, index): WalletSwap => ({
      id: `${row.tx_hash}:${index}`,
      time: Date.parse(row.block_timestamp),
      sold: { symbol: symbolOf(row.from_token_address), amount: Number(row.from_token_amount) },
      bought: { symbol: symbolOf(row.to_token_address), amount: Number(row.to_token_amount) },
      valueUsd: row.volume_in_usd === null ? null : Number(row.volume_in_usd),
    }),
  );
  const swapTransactions = new Set(swapRows.map((row) => row.tx_hash));
  const transfers = transferRows.flatMap((row, index): WalletTransfer[] => {
    if (swapTransactions.has(row.tx_hash)) return [];
    const amount = Number(row.amount);
    const priceUsd = tokens[priceMint(row.token_address)]?.priceUsd ?? null;
    const valueUsd = priceUsd === null ? null : priceUsd * amount;
    if (valueUsd !== null && valueUsd < DUST_USD) return [];
    return [
      {
        id: `${row.tx_hash}:${index}`,
        time: Date.parse(row.block_timestamp),
        direction: row.direction,
        moved: { symbol: row.symbol ?? symbolOf(priceMint(row.token_address)), amount },
        valueUsd,
        counterparty: row.direction === "in" ? row.from_address : row.to_address,
      },
    ];
  });
  return { swaps: swaps.sort((a, b) => b.time - a.time), transfers: transfers.sort((a, b) => b.time - a.time) };
}
