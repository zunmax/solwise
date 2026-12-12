/** What the money moves with. Yields are compared only within one of these. */
export const EXPOSURES = [
  { id: "dollar", label: "Dollar" },
  { id: "sol", label: "SOL" },
  { id: "btc", label: "BTC" },
  { id: "mixed", label: "Mixed" },
] as const;

type RankedRow = { safety: { score: number | null; cap: string | null }; sizeUsd: number | null };

const SAFE_SCORE = 75;
const BALANCED_SCORE = 55;
const SAFE_SIZE_USD = 10_000_000;
/** Smaller options are too thin to put real money into without moving their rate or price. */
const BALANCED_SIZE_USD = 1_000_000;

/**
 * Risk levels, each with the rule it applies shown to the reader. Options Bagcheck cannot score never count as safe,
 * because their safety cannot be shown, but they appear at "Balanced" unless what they redeem into is in trouble. */
export const RISK_LEVELS = [
  {
    id: "safe",
    label: "Safe",
    rule: `Safety ${SAFE_SCORE}% or more, $10M or more in it`,
    includes: (row: RankedRow) => row.safety.score !== null && row.safety.score >= SAFE_SCORE && (row.sizeUsd ?? 0) >= SAFE_SIZE_USD,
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
  "Safety is Bagcheck's own score from CoinGecko data on the token you end up holding, not a CoinGecko field. Weights: price stability 30 (how far it fell below its expected price in 90 days), exit liquidity 25 (money on the other side of its pools), size and track record 20 (market cap and how long it has traded), holders 15, controls and warnings 10 (freeze power and CoinGecko notices). Parts CoinGecko has no figure for are left out and the rest reweighted; with fewer than three, the option is not scored. A protocol pause or a fall of more than 5% below the expected price caps the score at 20%. Pools take the score of their weaker token. Lending markets, vaults and fixed-yield tokens have no traded token CoinGecko tracks, so they are not scored, but a problem with what they redeem into still shows. The score does not cover smart contract, oracle or curator risk.";
