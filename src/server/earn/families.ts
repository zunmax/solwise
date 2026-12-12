import "server-only";

import { getDollarStablecoinIds } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getLiquidStakingTokens } from "@/server/staking/liquidStaking";
import { getYieldDollars } from "@/server/staking/yieldDollars";
import type { Exposure } from "./types";

const BTC_COIN_ID = "bitcoin";
/** Wrapped BTC trades within a fraction of a percent of bitcoin; 2% leaves room for a stale quote without catching other coins. */
const BTC_PRICE_TOLERANCE = 0.02;
/** Native SOL, as a wallet holds it, and wrapped SOL, as pools hold it. */
const SOL_COIN_IDS = ["solana", "wrapped-solana"];

/** What a token moves with, and whether holding it already earns, as a staking token or a yield-bearing dollar does. */
export type TokenFamily = { exposure: Exposure; earnsYield: boolean };

/**
 * Classifies tokens by CoinGecko coin id: dollar stablecoins and yield-bearing dollars by CoinGecko's categories, SOL and
 * its staking tokens, and BTC for any token priced within 2% of one bitcoin, since wrapped BTC such as Wormhole's WBTC is
 * in no BTC category. Null for other tokens. */
export async function getTokenFamilies(coinIds: string[]): Promise<(coinId: string) => TokenFamily | null> {
  const [dollarIds, yieldDollars, lsts, prices] = await Promise.all([
    getDollarStablecoinIds(),
    getYieldDollars(),
    getLiquidStakingTokens(),
    getFreshPrices([BTC_COIN_ID, ...coinIds]),
  ]);
  const dollar = new Set(dollarIds);
  const earningDollar = new Set(yieldDollars.map((token) => token.id));
  const sol = new Set(SOL_COIN_IDS);
  const staking = new Set(lsts.map((token) => token.id));
  const btcUsd = prices[BTC_COIN_ID]?.usd;
  const tracksBtc = (coinId: string) =>
    btcUsd !== undefined && prices[coinId] !== undefined && Math.abs(prices[coinId].usd / btcUsd - 1) <= BTC_PRICE_TOLERANCE;
  return (coinId) => {
    if (earningDollar.has(coinId)) return { exposure: "dollar", earnsYield: true };
    if (dollar.has(coinId)) return { exposure: "dollar", earnsYield: false };
    if (staking.has(coinId)) return { exposure: "sol", earnsYield: true };
    if (sol.has(coinId)) return { exposure: "sol", earnsYield: false };
    return tracksBtc(coinId) ? { exposure: "btc", earnsYield: false } : null;
  };
}
