import type { Exit, OpportunityKind } from "@/server/earn/types";

/** What the money moves with. Yields are compared only within one of these. */
export const EXPOSURES = [
  { id: "dollar", label: "Dollar" },
  { id: "sol", label: "SOL" },
  { id: "btc", label: "BTC" },
  { id: "mixed", label: "Mixed" },
] as const;

/** How each exposure reads inside a sentence that starts "I hold". */
export const HOLDING_WORDS: Record<(typeof EXPOSURES)[number]["id"], string> = { dollar: "dollars", sol: "SOL", btc: "BTC", mixed: "a mix of tokens" };

type RankedRow = {
  kind: OpportunityKind;
  isolatedMarket?: true;
  safety: { score: number | null; cap: string | null };
  sizeUsd: number | null;
  marketExposed: boolean;
  exit: Exit;
};

export const SAFE_SCORE = 75;
const BALANCED_SCORE = 55;
const SAFE_SIZE_USD = 10_000_000;
/** Smaller options are too thin to put real money into without moving their rate or price. */
const BALANCED_SIZE_USD = 1_000_000;
/** Above this share lent out, withdrawals can wait for borrowers to repay. */
const TIGHT_UTILIZATION = 95;
/** Safe needs at least this much able to leave at once: free in a lending market, or waiting in pools to buy a held token. */
const SAFE_AVAILABLE_USD = 1_000_000;

/** A lending market nearly fully lent out, or a vault with withdrawals waiting. Utilization is judged as shown, to one decimal. */
export const isTightExit = (exit: Exit) =>
  exit.kind === "withdraw" &&
  ((exit.utilization !== null && Math.round(exit.utilization * 10) / 10 >= TIGHT_UTILIZATION) || (exit.queuedUsd ?? 0) > 0);

/** Kinds whose main risk is one the token score leaves out: a curator choosing markets, or selling a PT at market before maturity. */
const OUTSIDE_SAFE: OpportunityKind[] = ["vault", "fixed"];

/** Risk levels, each with the rule it applies shown to the reader. Safe also leaves out isolated lending markets,
curated vaults and fixed-yield tokens, whose main risk the token score does not cover, and positions whose price
moves are not scored. */
export const RISK_LEVELS = [
  {
    id: "safe",
    label: "Safe",
    rule: `Safety ${SAFE_SCORE}%+, $10M+ in it, free to exit`,
    includes: (row: RankedRow) =>
      row.safety.score !== null &&
      row.safety.score >= SAFE_SCORE &&
      !OUTSIDE_SAFE.includes(row.kind) &&
      !row.isolatedMarket &&
      !row.marketExposed &&
      !isTightExit(row.exit) &&
      !(row.exit.kind === "withdraw" && row.exit.availableUsd !== null && row.exit.availableUsd < SAFE_AVAILABLE_USD) &&
      !(row.exit.kind === "sell" && (row.exit.liquidityUsd ?? 0) < SAFE_AVAILABLE_USD) &&
      (row.sizeUsd ?? 0) >= SAFE_SIZE_USD,
  },
  {
    id: "balanced",
    label: "Balanced",
    rule: `Safety ${BALANCED_SCORE}%+ or unscored, $1M+ in it`,
    includes: (row: RankedRow) =>
      (row.safety.score === null ? !row.safety.cap : row.safety.score >= BALANCED_SCORE) && (row.sizeUsd ?? 0) >= BALANCED_SIZE_USD,
  },
  { id: "all", label: "Everything", rule: "Every option, warnings included", includes: () => true },
] as const;

export const SAFE_LEVEL = RISK_LEVELS[0];

/** The yield options are ranked by: the 7-day average where the platform publishes one, so a brief spike does not lead. */
export const rankingYield = (row: { apy: number | null; apy7d: number | null }) => row.apy7d ?? row.apy;

export const SAFETY_METHOD =
  "Solwise's own score for the token you end up holding. It looks at how steady its price was, how easy it is to sell, its size and age, how many people hold it, and whether its issuer can freeze, pause or take tokens. A CoinGecko warning notice lowers it, a depeg or pause caps it at 20%, and a token whose data could not be read is not scored. It does not cover bugs or hacks in the platform itself.";
