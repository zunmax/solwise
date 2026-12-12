/** Coins the funding monitor offers, by CoinGecko coin id. */
export const FUNDING_COINS = [
  { id: "solana", label: "SOL" },
  { id: "jupiter-exchange-solana", label: "JUP" },
  { id: "jito-governance-token", label: "JTO" },
  { id: "dogwifcoin", label: "WIF" },
  { id: "bonk", label: "BONK" },
  { id: "pyth-network", label: "PYTH" },
  { id: "bitcoin", label: "BTC" },
  { id: "ethereum", label: "ETH" },
] as const;

export type FundingCoin = (typeof FUNDING_COINS)[number];

/** Funding rates are compared over this period. */
export const FUNDING_PERIOD_HOURS = 8;
export const HOURS_PER_YEAR = 8760;
