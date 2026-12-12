/** Assets the lending comparison offers, by CoinGecko coin id. Mints are looked up from CoinGecko, never typed in. */
export const LENDING_ASSETS = [
  { id: "usdc", label: "USDC", coinId: "usd-coin" },
  { id: "sol", label: "SOL", coinId: "wrapped-solana" },
  { id: "usdt", label: "USDT", coinId: "tether" },
  { id: "jitosol", label: "JitoSOL", coinId: "jito-staked-sol" },
  { id: "jupsol", label: "JupSOL", coinId: "jupiter-staked-sol" },
  { id: "cbbtc", label: "cbBTC", coinId: "coinbase-wrapped-btc" },
  { id: "usdg", label: "USDG", coinId: "global-dollar" },
  { id: "pyusd", label: "PYUSD", coinId: "paypal-usd" },
] as const;

export type LendingAsset = (typeof LENDING_ASSETS)[number];
