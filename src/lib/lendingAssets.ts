/**
 * Assets whose lending markets the yield finder compares, by CoinGecko coin id. Mints are looked up from CoinGecko,
 * never typed in. `exposure` is what a lender's money moves with. */
export const LENDING_ASSETS = [
  { label: "USDC", coinId: "usd-coin", exposure: "dollar" },
  { label: "USDT", coinId: "tether", exposure: "dollar" },
  { label: "USDG", coinId: "global-dollar", exposure: "dollar" },
  { label: "PYUSD", coinId: "paypal-usd", exposure: "dollar" },
  { label: "SOL", coinId: "wrapped-solana", exposure: "sol" },
  { label: "JitoSOL", coinId: "jito-staked-sol", exposure: "sol" },
  { label: "JupSOL", coinId: "jupiter-staked-sol", exposure: "sol" },
  { label: "cbBTC", coinId: "coinbase-wrapped-btc", exposure: "btc" },
] as const;

export type LendingAsset = (typeof LENDING_ASSETS)[number];
