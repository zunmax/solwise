import "server-only";

import type { PricePoint } from "@/lib/annualYield";
import type { SafetyInputs } from "@/lib/safety";
import { worstFallBelowExpected } from "@/lib/priceStability";
import { DAY_MS } from "@/lib/units";
import { orNull, settled } from "@/server/dataFailure";
import { getCoinDetails } from "@/server/coingecko/coinDetails";
import { getDailyPrices, getTradingDays } from "@/server/coingecko/history";
import { getDollarStablecoinIds } from "@/server/coingecko/listings";
import { getOnchainTokens, getTokenHolders, type OnchainToken } from "@/server/coingecko/onchainTokens";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getPoolSides, getTokenPoolAddresses, type PoolSides } from "@/server/lp/pools";
import { getLiquidStakingTokens } from "@/server/staking/liquidStaking";
import { getYieldDollars } from "@/server/staking/yieldDollars";
import { getSolanaPowers } from "@/server/tokenPowers/solana";

const STABILITY_WINDOW_DAYS = 90;
/** Exit liquidity counts the other side of this many of the token's busiest pools. */
const EXIT_POOLS = 5;

/** How a token's price is judged: a plain dollar stablecoin against $1 ("peg"), a yield-bearing dollar against its
trend in dollars ("usd"), a staking token against its trend in SOL ("sol"), and the rest not at all. */
type Valuation = "peg" | "usd" | "sol" | "market";

/** Decides once per token, from CoinGecko's categories, whatever position mentions it. A yield-bearing dollar that is
also in the stablecoin category grows past $1, so it is judged by its trend. */
async function getValuations(tokens: Record<string, OnchainToken>): Promise<(mint: string) => Valuation> {
  const [dollarIds, yieldDollars, stakingTokens] = await Promise.all([getDollarStablecoinIds(), getYieldDollars(), getLiquidStakingTokens()]);
  const pegged = new Set(dollarIds);
  const yielding = new Set(yieldDollars.map((token) => token.id));
  const staking = new Set(stakingTokens.map((token) => token.id));
  return (mint) => {
    const coinId = tokens[mint]?.coinId;
    if (!coinId) return "market";
    return yielding.has(coinId) ? "usd" : pegged.has(coinId) ? "peg" : staking.has(coinId) ? "sol" : "market";
  };
}

/** Dollar tokens, pegged or yielding, are priced in dollars; staking tokens in SOL. */
const isDollar = (valuation: Valuation) => valuation === "peg" || valuation === "usd";

/** Money on the other side of the token's busiest pools: what a seller can actually receive, which a pool's total hides
when one side is nearly empty. Spoofed pools are skipped: one holding over 105% of the token's market cap, or one whose
other side CoinGecko does not list (such as a fake "MONERO" valued at billions against $141 of USDC). */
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
  const [details, tradingDays, histories, fresh] = await Promise.all([
    Promise.all(coinIds.map((coinId) => settled(getCoinDetails([coinId])))),
    Promise.all(coinIds.map((coinId) => settled(getTradingDays(coinId)))),
    Promise.all(
      unique.map((mint) => {
        const coinId = tokens[mint]?.coinId;
        const valuation = valuationOf(mint);
        return coinId && valuation !== "market" ? settled(getDailyPrices(coinId, STABILITY_WINDOW_DAYS, isDollar(valuation) ? "usd" : "sol")) : null;
      }),
    ),
    orNull(getFreshPrices(coinIds.filter((coinId) => unique.some((mint) => tokens[mint]?.coinId === coinId && isDollar(valuationOf(mint)))))),
  ]);
  return { tokens, valuationOf, coinIds, details, tradingDays, histories, fresh };
}

/** A dollar token's daily history plus today's fresh price, so a depeg that starts today counts before CoinGecko adds
the day's point. Staking tokens are checked live against their stake pool instead (sources/staking.ts). */
function withLatestPrice(history: PricePoint[], coinId: string, valuation: Valuation, fresh: Record<string, { usd: number }> | null): PricePoint[] {
  const usd = fresh?.[coinId]?.usd;
  const last = history.at(-1);
  return !isDollar(valuation) || usd === undefined || !last ? history : [...history, { time: last.time + DAY_MS, price: usd }];
}

/** The busiest pools of each token, how much sits on each side, the tokens on their other side, and whose list failed. */
async function getExitInputs(unique: string[]) {
  const poolLists = await Promise.all(unique.map((mint) => settled(getTokenPoolAddresses(mint, EXIT_POOLS))));
  const sides = await getPoolSides(poolLists.flatMap((list) => (list.status === "ok" ? list.value : [])));
  const poolTokens = await getOnchainTokens(sides.flatMap((pool) => [pool.baseMint, pool.quoteMint]));
  return { sides, poolTokens, poolListFailed: poolLists.map((list) => list.status === "unavailable") };
}

/** Safety inputs for each mint: CoinGecko's market data, and issuer powers from the mint account on Solana. A mint
CoinGecko does not track gets nulls for its market figures. Market data and exit liquidity load side by side,
since neither needs the other. */
export async function getSafetyInputs(mints: string[]): Promise<Record<string, SafetyInputs>> {
  const unique = [...new Set(mints)];
  const [{ tokens, valuationOf, coinIds, details, tradingDays, histories, fresh }, { sides, poolTokens, poolListFailed }, holders, powers] =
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
      const valuation = valuationOf(mint);
      return [
        mint,
        {
          priceGap:
            valuation === "market"
              ? "market"
              : history?.status === "ok" && coinId
                ? worstFallBelowExpected(withLatestPrice(history.value, coinId, valuation, fresh), valuation === "peg" ? 1 : undefined)
                : null,
          ...exitFor(mint, sides, marketCapUsd, poolTokens),
          marketCapUsd,
          ageDays: coinId ? (daysById[coinId] ?? null) : null,
          holders: holderCount.status === "ok" ? holderCount.value : null,
          powers: powers?.[mint] ?? null,
          notice: detail?.notice ?? null,
          readFailed:
            powers === null ||
            (coinId !== null && coinFailed.has(coinId)) ||
            history?.status === "unavailable" ||
            poolListFailed[index] ||
            holderCount.status === "unavailable",
        },
      ];
    }),
  );
}
