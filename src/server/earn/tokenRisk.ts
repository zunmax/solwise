import "server-only";

import type { SafetyInputs } from "@/lib/safety";
import { worstGapBelowTrend } from "@/lib/priceStability";
import { logFailure, rethrowUnlessDataFailure } from "@/server/apiResponse";
import { getCoinDetails } from "@/server/coingecko/coinDetails";
import { getDailyPrices, getTradingDays } from "@/server/coingecko/history";
import { getOnchainTokens, getTokenInfo } from "@/server/coingecko/onchainTokens";

const STABILITY_WINDOW_DAYS = 90;

/** How each token's price is judged: against SOL for tokens worth a set amount of SOL, in dollars, or not at all. */
export type Valuation = "sol" | "usd" | "market";

/** CoinGecko has no page for some tokens (a 404); that figure becomes unknown for that token alone. */
async function orNull<T>(load: Promise<T>): Promise<T | null> {
  try {
    return await load;
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return null;
  }
}

/** CoinGecko's safety inputs for each mint. A mint CoinGecko does not track gets nulls throughout. */
export async function getSafetyInputs(valuations: Record<string, Valuation>): Promise<Record<string, SafetyInputs>> {
  const mints = Object.keys(valuations);
  const [tokens, infos] = await Promise.all([getOnchainTokens(mints), Promise.all(mints.map((mint) => orNull(getTokenInfo(mint))))]);
  const coinIds = [...new Set(mints.flatMap((mint) => tokens[mint]?.coinId ?? []))];
  const [details, tradingDays, histories] = await Promise.all([
    Promise.all(coinIds.map((coinId) => orNull(getCoinDetails([coinId])))),
    Promise.all(coinIds.map((coinId) => orNull(getTradingDays(coinId)))),
    Promise.all(
      mints.map((mint) => {
        const coinId = tokens[mint]?.coinId;
        const valuation = valuations[mint];
        return coinId && valuation !== "market" ? orNull(getDailyPrices(coinId, STABILITY_WINDOW_DAYS, valuation)) : null;
      }),
    ),
  ]);
  const detailById = Object.fromEntries(coinIds.map((coinId, index) => [coinId, details[index]?.[coinId] ?? null]));
  const daysById = Object.fromEntries(coinIds.map((coinId, index) => [coinId, tradingDays[index]]));
  return Object.fromEntries(
    mints.map((mint, index) => {
      const token = tokens[mint];
      const coinId = token?.coinId ?? null;
      const detail = coinId ? detailById[coinId] : null;
      const history = histories[index];
      return [
        mint,
        {
          priceGap: valuations[mint] === "market" ? "market" : history ? worstGapBelowTrend(history) : null,
          exitLiquidityUsd: token?.exitLiquidityUsd ?? null,
          exitShare: token?.exitShare ?? null,
          marketCapUsd: token?.marketCapUsd ?? detail?.marketCapUsd ?? null,
          ageDays: coinId ? (daysById[coinId] ?? null) : null,
          holders: infos[index]?.holders ?? null,
          canFreeze: infos[index]?.canFreeze ?? null,
          notice: detail?.notice ?? null,
        },
      ];
    }),
  );
}
