import type { Exit, OpportunityKind } from "@/server/earn/types";

/** What the money moves with. Yields are compared only within one of these. */
export const EXPOSURES = [
  { id: "dollar", label: "Dollar" },
  { id: "sol", label: "SOL" },
  { id: "btc", label: "BTC" },
  { id: "mixed", label: "Mixed" },
] as const;

type RankedRow = {
  kind: OpportunityKind;
  isolatedMarket?: true;
  safety: { score: number | null; cap: string | null };
  sizeUsd: number | null;
  marketExposed: boolean;
  exit: Exit;
};

const SAFE_SCORE = 75;
const BALANCED_SCORE = 55;
const SAFE_SIZE_USD = 10_000_000;
/** Smaller options are too thin to put real money into without moving their rate or price. */
const BALANCED_SIZE_USD = 1_000_000;
/** Above this share lent out, withdrawals can wait for borrowers to repay. */
const TIGHT_UTILIZATION = 95;
/** Safe needs at least this much able to leave a lending market at once. */
const SAFE_AVAILABLE_USD = 1_000_000;

/** A lending market nearly fully lent out, or a vault with withdrawals waiting. Utilization is judged as shown, to one decimal. */
export const isTightExit = (exit: Exit) =>
  exit.kind === "withdraw" &&
  ((exit.utilization !== null && Math.round(exit.utilization * 10) / 10 >= TIGHT_UTILIZATION) || (exit.queuedUsd ?? 0) > 0);

/** Kinds whose main risk is one the token score leaves out: a curator choosing markets, or selling a PT at market before maturity. */
const OUTSIDE_SAFE: OpportunityKind[] = ["vault", "fixed"];

/**
 * Risk levels, each with the rule it applies shown to the reader. Safe also leaves out isolated lending markets,
 * curated vaults and fixed-yield tokens, whose main risk the token score does not cover, and positions whose price
 * moves are not scored. */
export const RISK_LEVELS = [
  {
    id: "safe",
    label: "Safe",
    rule: `Safety ${SAFE_SCORE}% or more, $10M or more in it, money free to withdraw; no isolated markets, curated vaults or unscored price moves`,
    includes: (row: RankedRow) =>
      row.safety.score !== null &&
      row.safety.score >= SAFE_SCORE &&
      !OUTSIDE_SAFE.includes(row.kind) &&
      !row.isolatedMarket &&
      !row.marketExposed &&
      !isTightExit(row.exit) &&
      !(row.exit.kind === "withdraw" && row.exit.availableUsd !== null && row.exit.availableUsd < SAFE_AVAILABLE_USD) &&
      (row.sizeUsd ?? 0) >= SAFE_SIZE_USD,
  },
  {
    id: "balanced",
    label: "Balanced",
    rule: `Safety ${BALANCED_SCORE}% or more, or not scored with no warning; $1M or more in it`,
    includes: (row: RankedRow) =>
      (row.safety.score === null ? !row.safety.cap : row.safety.score >= BALANCED_SCORE) && (row.sizeUsd ?? 0) >= BALANCED_SIZE_USD,
  },
  { id: "all", label: "Everything", rule: "Every option, warnings included", includes: () => true },
] as const;

export const SAFETY_METHOD =
  "Safety is Solwise's own score of the token you end up holding, not a CoinGecko figure. Weights: price stability 30 (how far it fell below its expected price in 90 days), exit liquidity 25 (money on the other side of its five busiest pools), size and track record 20 (market cap and how long it has traded), holders 15, controls and warnings 10 (whether the issuer can take back, freeze or pause tokens, read from the token's mint account on Solana, and CoinGecko's notices). Parts with no figure are left out and the rest reweighted; with fewer than three, the option is not scored. A protocol pause or a fall of more than 5% below the expected price caps the score at 20%. Lending deposits, vault shares, fixed-yield tokens and pool shares have no traded token of their own, so they take the score of the weakest token they redeem into, shown as \"By\" that token: it rates the token, not the platform. Tokens that move with the market leave price stability out, so their price risk is not in the score and they never count as Safe. Nor do lending markets 95% or more lent out or with under $1M free to withdraw, isolated lending markets, whose risk sits in the collateral borrowers post, curated vaults, whose curator decides where deposits go, or fixed-yield tokens. The score does not cover smart contract, oracle or curator risk.";
