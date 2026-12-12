/**
 * Assets whose lending markets the yield finder compares, by CoinGecko coin id. Mints are looked up from CoinGecko,
 * never typed in. `exposure` is what a lender's money moves with. */
export const LENDING_ASSETS = [
  { id: "usdc", label: "USDC", coinId: "usd-coin", exposure: "dollar" },
  { id: "usdt", label: "USDT", coinId: "tether", exposure: "dollar" },
  { id: "usdg", label: "USDG", coinId: "global-dollar", exposure: "dollar" },
  { id: "pyusd", label: "PYUSD", coinId: "paypal-usd", exposure: "dollar" },
  { id: "sol", label: "SOL", coinId: "wrapped-solana", exposure: "sol" },
  { id: "jitosol", label: "JitoSOL", coinId: "jito-staked-sol", exposure: "sol" },
  { id: "jupsol", label: "JupSOL", coinId: "jupiter-staked-sol", exposure: "sol" },
  { id: "cbbtc", label: "cbBTC", coinId: "coinbase-wrapped-btc", exposure: "btc" },
] as const;

export type LendingAsset = (typeof LENDING_ASSETS)[number];
