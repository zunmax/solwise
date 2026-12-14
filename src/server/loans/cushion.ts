import "server-only";

import { worstMove } from "@/lib/cushion";
import { getDailyPrices } from "@/server/coingecko/history";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { getTokenFamilies } from "@/server/earn/families";
import type { Loan, LoanAsset } from "./types";

/** The past falls a loan is checked against, in days. */
export const REPLAY_DAYS = [1, 7, 30];
const REPLAY_HISTORY_DAYS = 365;

/**
 * The one token whose price decides a loan, when there is one: a single volatile collateral against dollar debt
 * liquidates when that token falls; dollar collateral against a single volatile debt, when the debt token rises.
 * Loans that mix tokens, or set one volatile token against another, have no single trigger price. */
export type Trigger = { symbol: string; coinId: string; direction: "falls" | "rises"; priceUsd: number };

/** The token's worst fall or rise within each of `REPLAY_DAYS` over the last year. Null where its history is too short. */
export type Replay = { days: number; worst: number | null }[];

export type LoanCushion = { trigger: Trigger | null; replay: Replay | null };

const priceOf = (asset: LoanAsset) => (asset.amount > 0 ? asset.valueUsd / asset.amount : null);

/** The trigger and its replay for each loan, by loan id. Prices come from CoinGecko, so a token it does not list has none. */
export async function getLoanCushions(loans: Loan[]): Promise<Record<string, LoanCushion>> {
  const mints = loans.flatMap((loan) => [...loan.collateral, ...loan.debt].map((asset) => asset.mint));
  const tokens = await getOnchainTokens(mints);
  const coinIds = [...new Set(Object.values(tokens).flatMap((token) => (token.coinId ? [token.coinId] : [])))];
  const familyOf = await getTokenFamilies(coinIds);
  const isDollar = (asset: LoanAsset) => {
    const coinId = tokens[asset.mint]?.coinId;
    return coinId ? familyOf(coinId)?.exposure === "dollar" : false;
  };

  const triggers = Object.fromEntries(
    loans.map((loan): [string, Trigger | null] => {
      const single = (assets: LoanAsset[], direction: Trigger["direction"], others: LoanAsset[]): Trigger | null => {
        if (assets.length !== 1 || isDollar(assets[0]) || !others.length || !others.every(isDollar)) return null;
        const coinId = tokens[assets[0].mint]?.coinId;
        const priceUsd = priceOf(assets[0]);
        return coinId && priceUsd ? { symbol: assets[0].symbol, coinId, direction, priceUsd } : null;
      };
      return [loan.id, single(loan.collateral, "falls", loan.debt) ?? single(loan.debt, "rises", loan.collateral)];
    }),
  );

  const histories = new Map(
    await Promise.all(
      [...new Set(Object.values(triggers).flatMap((trigger) => (trigger ? [trigger.coinId] : [])))].map(
        async (coinId) => [coinId, await getDailyPrices(coinId, REPLAY_HISTORY_DAYS)] as const,
      ),
    ),
  );

  return Object.fromEntries(
    loans.map((loan) => {
      const trigger = triggers[loan.id];
      const history = trigger ? histories.get(trigger.coinId) : undefined;
      const replay = trigger && history ? REPLAY_DAYS.map((days) => ({ days, worst: worstMove(history, days, trigger.direction === "falls" ? "fall" : "rise") })) : null;
      return [loan.id, { trigger, replay }];
    }),
  );
}
