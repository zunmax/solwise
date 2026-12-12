/** Pairs the LP planner offers, by CoinGecko coin id. Mints are looked up from CoinGecko, never typed in. */
export const LP_PAIRS = [
  { id: "sol-usdc", label: "SOL / USDC", base: "wrapped-solana", quote: "usd-coin" },
  { id: "jup-sol", label: "JUP / SOL", base: "jupiter-exchange-solana", quote: "wrapped-solana" },
  { id: "jitosol-sol", label: "JitoSOL / SOL", base: "jito-staked-sol", quote: "wrapped-solana" },
  { id: "bonk-sol", label: "BONK / SOL", base: "bonk", quote: "wrapped-solana" },
  { id: "ray-sol", label: "RAY / SOL", base: "raydium", quote: "wrapped-solana" },
  { id: "sol-usdt", label: "SOL / USDT", base: "wrapped-solana", quote: "tether" },
] as const;

export type LpPair = (typeof LP_PAIRS)[number];

export const DEFAULT_DEPOSIT_USD = 10_000;
/** ±10% around the entry price for concentrated pools. */
export const DEFAULT_RANGE_PERCENT = 10;
