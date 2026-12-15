import "server-only";

import { cacheLife } from "next/cache";
import { coingecko, numberOrNull } from "@/server/coingecko/client";
import { getVenueQuotes } from "@/server/coingecko/exchangeDepth";
import { getWellKnownSymbols } from "@/server/coingecko/listings";
import { getTokenLogos } from "@/server/coingecko/onchainTokens";
import { getFreshPrices } from "@/server/coingecko/prices";
import { SOL_MINT } from "@/server/config";
import { orNull } from "@/server/dataFailure";
import { getSolanaPowers } from "@/server/tokenPowers/solana";
import { UNKNOWN_POWERS, type TokenPowers } from "@/server/tokenPowers/types";

/** Selling into a constant-product pool moves the price 2% once this share of its total reserves has been sold. */
const POOL_SHARE_FOR_2_PERCENT = (1 / Math.sqrt(0.98) - 1) / 2;
const MIN_VALUE_FOR_DEPTH_USD = 1;
const MAX_DEPTH_LOOKUPS = 25;
const BALANCES_PER_PAGE = 100;
/** Balances arrive largest first, so a wallet with more than 500 tokens loses only its smallest ones. */
const MAX_BALANCE_PAGES = 5;
/** A wallet with this many holdings may hold more, all of them worth less than the smallest shown. */
export const MAX_HOLDINGS = BALANCES_PER_PAGE * MAX_BALANCE_PAGES;

type Balance = {
  address: string;
  token_type: "native" | "spl";
  name: string | null;
  symbol: string | null;
  coingecko_coin_id: string | null;
  balance: string | null;
  /** The amount in the token's smallest unit, always present; `balance` is null when CoinGecko cannot resolve the token. */
  balance_raw: string;
  decimals: number | null;
  price_usd: string | null;
  h24_price_change_percentage: string | null;
  total_reserve_in_usd: string | null;
};

export type Holding = {
  mint: string;
  symbol: string;
  name: string;
  /** The token's logo; null shows its letters instead. */
  imageUrl: string | null;
  coinId: string | null;
  amount: number;
  priceUsd: number | null;
  valueUsd: number | null;
  change24h: number | null;
  /** An unlisted token using the symbol of a well-known coin. */
  isLookalike: boolean;
  /** Null for SOL itself, which has no issuer. */
  powers: TokenPowers | null;
};

/** A page of a large wallet takes CoinGecko up to about 12 seconds, longer than the usual per-attempt timeout allows. */
const BALANCE_PAGE_DEADLINE_MS = 25_000;

/** The amount held in whole tokens, or null when neither form of the balance can be read. */
function amountOf(balance: Balance): number | null {
  if (balance.balance !== null) return Number(balance.balance);
  return balance.decimals === null ? null : Number(balance.balance_raw) / 10 ** balance.decimals;
}

type BalancePage = { data: { attributes: { balances: Balance[]; total_holdings?: number | null } } };

/** `capped` is true when every page came back full, so the wallet may hold more than was read; `totalHoldings` is
CoinGecko's count of every Solana token it holds. Pages are slow, so all are asked for at once; past the last token a
page is empty. */
async function getBalances(wallet: string): Promise<{ balances: Balance[]; capped: boolean; totalHoldings: number | null }> {
  "use cache";
  cacheLife("wallet");

  const pages = await Promise.all(
    Array.from({ length: MAX_BALANCE_PAGES }, (_, index) =>
      coingecko<BalancePage>(`/onchain/wallets/${wallet}/balances`, {
        networks: "solana",
        per_page: BALANCES_PER_PAGE,
        page: index + 1,
      }, { deadlineMs: BALANCE_PAGE_DEADLINE_MS }).then(({ data }) => data.attributes),
    ),
  );
  return {
    balances: pages.flatMap((page) => page.balances).filter((balance) => (amountOf(balance) ?? 0) > 0),
    capped: pages[MAX_BALANCE_PAGES - 1].balances.length === BALANCES_PER_PAGE,
    totalHoldings: pages[0].total_holdings ?? null,
  };
}

/** Whether the wallet holds more tokens than the ones read, all worth less than the smallest shown, and how many it holds
in all where CoinGecko counts them. */
export async function getHoldingsCount(wallet: string): Promise<{ capped: boolean; totalHoldings: number | null }> {
  const { capped, totalHoldings } = await getBalances(wallet);
  return { capped, totalHoldings };
}

/** Lookalikes carry the price of the coin they copy, so their stated value is left out. */
export function totalValueUsd(holdings: Holding[]): number {
  return holdings.reduce((total, holding) => total + (holding.isLookalike ? 0 : (holding.valueUsd ?? 0)), 0);
}

/** Null when neither exchange order books nor a pool reserve is known, so an unknown depth never reads as $0 sellable. */
async function getSellDepth(balance: Balance): Promise<number | null> {
  const quotes = balance.coingecko_coin_id ? await getVenueQuotes(balance.coingecko_coin_id) : [];
  if (quotes.length) return quotes.reduce((total, quote) => total + quote.sellDepthUsd, 0);
  const reserveUsd = numberOrNull(balance.total_reserve_in_usd);
  return reserveUsd === null ? null : reserveUsd * POOL_SHARE_FOR_2_PERCENT;
}

type ValuedBalance = Pick<Holding, "amount" | "priceUsd" | "valueUsd" | "change24h"> & { balance: Balance };

/** Balances with prices, largest value first. */
async function getValuedBalances(wallet: string): Promise<ValuedBalance[]> {
  const { balances } = await getBalances(wallet);
  const prices = await getFreshPrices(balances.flatMap((balance) => balance.coingecko_coin_id ?? []));
  return balances
    .map((balance) => {
      /** The onchain price comes from the largest pool, which can be a fake one, so the coin price wins when it is fresh. */
      const coinPrice = balance.coingecko_coin_id ? prices[balance.coingecko_coin_id] : undefined;
      const priceUsd = coinPrice?.usd ?? numberOrNull(balance.price_usd);
      const amount = amountOf(balance)!;
      return {
        balance,
        amount,
        priceUsd,
        valueUsd: priceUsd === null ? null : priceUsd * amount,
        change24h: coinPrice ? coinPrice.change24h : numberOrNull(balance.h24_price_change_percentage),
      };
    })
    .sort((a, b) => (b.valueUsd ?? 0) - (a.valueUsd ?? 0));
}

const symbolOf = (balance: Balance) => balance.symbol ?? "Unknown";

/** A token CoinGecko does not list that uses the symbol of one of the largest coins. */
/** Native SOL's address in the balances is the system program, so its logo is looked up under wrapped SOL's mint. */
const logoMint = (balance: Balance) => (balance.token_type === "native" ? SOL_MINT : balance.address);

const isLookalike = (balance: Balance, wellKnownSymbols: string[]) =>
  !balance.coingecko_coin_id && wellKnownSymbols.includes(symbolOf(balance).trim().toUpperCase());

export async function getHoldings(wallet: string): Promise<Holding[]> {
  const valued = await getValuedBalances(wallet);
  const [wellKnownSymbols, powers, logos] = await Promise.all([
    getWellKnownSymbols(),
    /** The balances still show when the chain cannot be read; every token's issuer powers are then unknown, never "no". */
    orNull(getSolanaPowers(valued.filter(({ balance }) => balance.token_type === "spl").map(({ balance }) => balance.address))),
    /** Logos are decoration: if they cannot be read, every token shows its letters instead. */
    orNull(getTokenLogos(valued.map(({ balance }) => logoMint(balance)))),
  ]);
  return valued.map(({ balance, ...value }) => {
    const symbol = symbolOf(balance);
    const lookalike = isLookalike(balance, wellKnownSymbols);
    return {
      ...value,
      mint: balance.address,
      symbol,
      name: balance.name ?? symbol,
      /** A lookalike's logo is usually the famous coin's, which is the trick, so it shows its letters instead. */
      imageUrl: lookalike ? null : (logos?.[logoMint(balance)] ?? null),
      coinId: balance.coingecko_coin_id,
      isLookalike: lookalike,
      powers: powers ? (powers[balance.address] ?? null) : balance.token_type === "spl" ? UNKNOWN_POWERS : null,
    };
  });
}

/** What the largest holdings could be sold for before their price falls 2%, by mint, capped at each holding's value.
Lookalikes are left out, as they are from the wallet total. Mints not looked up, or with no known depth, are absent. */
export async function getSellableByMint(wallet: string): Promise<Record<string, number>> {
  const [valued, wellKnownSymbols] = await Promise.all([getValuedBalances(wallet), getWellKnownSymbols()]);
  const looked = valued
    .filter(({ balance }) => !isLookalike(balance, wellKnownSymbols))
    .slice(0, MAX_DEPTH_LOOKUPS)
    .filter(({ valueUsd }) => (valueUsd ?? 0) >= MIN_VALUE_FOR_DEPTH_USD);
  const entries = await Promise.all(
    looked.map(async ({ balance, valueUsd }) => {
      const depth = await getSellDepth(balance);
      return depth === null ? [] : [[balance.address, Math.min(valueUsd!, depth)] as const];
    }),
  );
  return Object.fromEntries(entries.flat());
}
