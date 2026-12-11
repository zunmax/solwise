import "server-only";

function required(name: "COINGECKO_API_KEY" | "SOLANA_RPC_URL"): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export const coingeckoApiKey = () => required("COINGECKO_API_KEY");
export const solanaRpcUrl = () => required("SOLANA_RPC_URL");

/** Public RPC endpoints, keyed by CoinGecko asset platform id. */
export const EVM_RPC_URLS: Readonly<Record<string, string>> = {
  ethereum: "https://ethereum-rpc.publicnode.com",
  base: "https://base-rpc.publicnode.com",
  "arbitrum-one": "https://arbitrum-one-rpc.publicnode.com",
  "optimistic-ethereum": "https://optimism-rpc.publicnode.com",
  "polygon-pos": "https://polygon-bor-rpc.publicnode.com",
  "binance-smart-chain": "https://bsc-rpc.publicnode.com",
  avalanche: "https://avalanche-c-chain-rpc.publicnode.com",
};
