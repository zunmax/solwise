import "server-only";

import type { SafetyInputs } from "@/lib/safety";
import { worstGapBelowTrend } from "@/lib/priceStability";
import { orNull, settled } from "@/server/dataFailure";
import { getCoinDetails } from "@/server/coingecko/coinDetails";
import { getDailyPrices, getTradingDays } from "@/server/coingecko/history";
import { getDollarStablecoinIds } from "@/server/coingecko/listings";
import { getOnchainTokens, getTokenHolders, type OnchainToken } from "@/server/coingecko/onchainTokens";
import { getPoolSides, getTokenPoolAddresses, type PoolSides } from "@/server/lp/pools";
import { getLiquidStakingTokens } from "@/server/staking/liquidStaking";
import { getYieldDollars } from "@/server/staking/yieldDollars";
import { getSolanaPowers } from "@/server/tokenPowers/solana";

const STABILITY_WINDOW_DAYS = 90;
/** Exit liquidity counts the other side of this many of the token's busiest pools. */
const EXIT_POOLS = 5;

/** How a token's price is judged: in dollars for dollar tokens, in SOL for staking tokens, not at all for the rest. */
type Valuation = "usd" | "sol" | "market";

/** Decides once per token, from CoinGecko's categories, whatever position mentions it. */
async function getValuations(tokens: Record<string, OnchainToken>): Promise<(mint: string) => Valuation> {
  const [dollarIds, yieldDollars, stakingTokens] = await Promise.all([getDollarStablecoinIds(), getYieldDollars(), getLiquidStakingTokens()]);
  const dollar = new Set([...dollarIds, ...yieldDollars.map((token) => token.id)]);
  const staking = new Set(stakingTokens.map((token) => token.id));
  return (mint) => {
    const coinId = tokens[mint]?.coinId;
    return coinId && dollar.has(coinId) ? "usd" : coinId && staking.has(coinId) ? "sol" : "market";
  };
}

/**
 * Money on the other side of the token's busiest pools: what a seller can actually receive, which a pool's total hides
 * when one side is nearly empty. Spoofed pools are skipped: one claiming more of the token than its whole market cap,
 * and one whose other side is a token CoinGecko does not list, such as a fake "MONERO" valued at billions against $141
 * of USDC. */
function exitFor(mint: string, sides: PoolSides[], marketCapUsd: number | null, poolTokens: Record<string, OnchainToken>) {
  let other = 0;
  let total = 0;
  for (const pool of sides) {
    const isBase = pool.baseMint === mint;
    if (!isBase && pool.quoteMint !== mint) continue;
    const own = isBase ? pool.baseUsd : pool.quoteUsd;
    const counter = isBase ? pool.quoteUsd : pool.baseUsd;
    if (marketCapUsd !== null && own > marketCapUsd * 1.05) continue;
    if (!poolTokens[isBase ? pool.quoteMint : pool.baseMint]?.coinId) continue;
    other += counter;
    total += own + counter;
  }
  return total > 0 ? { exitLiquidityUsd: other, exitShare: other / total } : { exitLiquidityUsd: null, exitShare: null };
}

/** Each token's coin page data and price history, which need only CoinGecko's onchain record of the tokens. */
async function getMarketInputs(unique: string[]) {
  const tokens = await getOnchainTokens(unique);
  const valuationOf = await getValuations(tokens);
  const coinIds = [...new Set(unique.flatMap((mint) => tokens[mint]?.coinId ?? []))];
  const [details, tradingDays, histories] = await Promise.all([
    Promise.all(coinIds.map((coinId) => settled(getCoinDetails([coinId])))),
    Promise.all(coinIds.map((coinId) => settled(getTradingDays(coinId)))),
    Promise.all(
      unique.map((mint) => {
        const coinId = tokens[mint]?.coinId;
        const valuation = valuationOf(mint);
        return coinId && valuation !== "market" ? settled(getDailyPrices(coinId, STABILITY_WINDOW_DAYS, valuation)) : null;
      }),
    ),
  ]);
  return { tokens, valuationOf, coinIds, details, tradingDays, histories };
}

/** The busiest pools of each token, how much sits on each side, the tokens on their other side, and whose list failed. */
async function getExitInputs(unique: string[]) {
  const poolLists = await Promise.all(unique.map((mint) => settled(getTokenPoolAddresses(mint, EXIT_POOLS))));
  const sides = await getPoolSides(poolLists.flatMap((list) => (list.status === "ok" ? list.value : [])));
  const poolTokens = await getOnchainTokens(sides.flatMap((pool) => [pool.baseMint, pool.quoteMint]));
  return { sides, poolTokens, poolListFailed: poolLists.map((list) => list.status === "unavailable") };
}

/**
 * Safety inputs for each mint: CoinGecko's market data, and issuer powers from the mint account on Solana. A mint
 * CoinGecko does not track gets nulls for its market figures. Market data and exit liquidity load side by side,
 * since neither needs the other. */
export async function getSafetyInputs(mints: string[]): Promise<Record<string, SafetyInputs>> {
  const unique = [...new Set(mints)];
  const [{ tokens, valuationOf, coinIds, details, tradingDays, histories }, { sides, poolTokens, poolListFailed }, holders, powers] =
    await Promise.all([
      getMarketInputs(unique),
      getExitInputs(unique),
      Promise.all(unique.map((mint) => settled(getTokenHolders(mint)))),
      orNull(getSolanaPowers(unique)),
    ]);
  const coinFailed = new Set(coinIds.filter((_, index) => details[index].status === "unavailable" || tradingDays[index].status === "unavailable"));
  const detailById = Object.fromEntries(
    coinIds.map((coinId, index) => {
      const read = details[index];
      return [coinId, read.status === "ok" ? (read.value[coinId] ?? null) : null];
    }),
  );
  const daysById = Object.fromEntries(
    coinIds.map((coinId, index) => {
      const read = tradingDays[index];
      return [coinId, read.status === "ok" ? read.value : null];
    }),
  );
  return Object.fromEntries(
    unique.map((mint, index): [string, SafetyInputs] => {
      const token = tokens[mint];
      const coinId = token?.coinId ?? null;
      const detail = coinId ? detailById[coinId] : null;
      const marketCapUsd = token?.marketCapUsd ?? detail?.marketCapUsd ?? null;
      const history = histories[index];
      const holderCount = holders[index];
      return [
        mint,
        {
          priceGap: valuationOf(mint) === "market" ? "market" : history?.status === "ok" ? worstGapBelowTrend(history.value) : null,
          ...exitFor(mint, sides, marketCapUsd, poolTokens),
          marketCapUsd,
          ageDays: coinId ? (daysById[coinId] ?? null) : null,
          holders: holderCount.status === "ok" ? holderCount.value : null,
          powers: powers?.[mint] ?? null,
          notice: detail?.notice ?? null,
          readFailed:
            (coinId !== null && coinFailed.has(coinId)) ||
            history?.status === "unavailable" ||
            poolListFailed[index] ||
            holderCount.status === "unavailable",
        },
      ];
    }),
  );
}
