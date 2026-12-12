/** What the money moves with. Yields are compared only within one of these. */
export const EXPOSURES = [
  { id: "dollar", label: "Dollar" },
  { id: "sol", label: "SOL" },
  { id: "btc", label: "BTC" },
  { id: "mixed", label: "Mixed" },
] as const;

type RankedRow = {
  safety: { score: number | null; cap: string | null };
  sizeUsd: number | null;
  /** Set when the score belongs to a token the position redeems into, not one it holds. */
  scoredBy: string | null;
  marketExposed: boolean;
};

const SAFE_SCORE = 75;
const BALANCED_SCORE = 55;
const SAFE_SIZE_USD = 10_000_000;
/** Smaller options are too thin to put real money into without moving their rate or price. */
const BALANCED_SIZE_USD = 1_000_000;

/**
 * Risk levels, each with the rule it applies shown to the reader. Safe needs a score of the token actually held, so a
 * platform position scored only by what it redeems into never counts, and neither does one whose price moves are not
 * scored. */
export const RISK_LEVELS = [
  {
    id: "safe",
    label: "Safe",
    rule: `Safety ${SAFE_SCORE}% or more for the token held, $10M or more in it, no unscored price moves`,
    includes: (row: RankedRow) =>
      row.safety.score !== null &&
      row.safety.score >= SAFE_SCORE &&
      row.scoredBy === null &&
      !row.marketExposed &&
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
  "Safety is Bagcheck's own score of the token you end up holding, not a CoinGecko figure. Weights: price stability 30 (how far it fell below its expected price in 90 days), exit liquidity 25 (money on the other side of its five busiest pools), size and track record 20 (market cap and how long it has traded), holders 15, controls and warnings 10 (freeze power and listing notices). Parts with no figure are left out and the rest reweighted; with fewer than three, the option is not scored. A protocol pause or a fall of more than 5% below the expected price caps the score at 20%. Lending deposits, vault shares, fixed-yield tokens and pool shares have no traded token of their own, so they take the score of the weakest token they redeem into, shown as \"By\" that token: it rates the token, not the platform. Tokens that move with the market leave price stability out, so their price risk is not in the score and they never count as Safe. The score does not cover smart contract, oracle or curator risk.";
