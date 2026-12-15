import "server-only";

function required(name: "COINGECKO_API_KEY" | "SOLANA_RPC_URL"): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

export const coingeckoApiKey = () => required("COINGECKO_API_KEY");
export const solanaRpcUrl = () => required("SOLANA_RPC_URL");

/** Wrapped SOL, the mint CoinGecko's onchain data prices SOL under. */
export const SOL_MINT = "So11111111111111111111111111111111111111112";

/**
 * Public JSON-RPC endpoints of Ethereum-style chains, keyed by CoinGecko asset platform id. Each answered eth_chainId
 * and batched calls when added (12 Dec 2026). Tron is reached through its Ethereum-compatible endpoint. zkSync Era is
 * left out because its contracts compile to a different bytecode, and "hyperliquid" because CoinGecko lists HyperCore
 * token ids there, not contracts; HyperEVM contracts are under "hyperevm". */
export const EVM_RPC_URLS: Readonly<Record<string, string>> = {
  ethereum: "https://ethereum-rpc.publicnode.com",
  "binance-smart-chain": "https://bsc-rpc.publicnode.com",
  avalanche: "https://avalanche-c-chain-rpc.publicnode.com",
  "arbitrum-one": "https://arbitrum-one-rpc.publicnode.com",
  base: "https://base-rpc.publicnode.com",
  "optimistic-ethereum": "https://optimism-rpc.publicnode.com",
  "polygon-pos": "https://polygon-bor-rpc.publicnode.com",
  ink: "https://rpc-gel.inkonchain.com",
  monad: "https://rpc.monad.xyz",
  plasma: "https://rpc.plasma.to",
  "x-layer": "https://rpc.xlayer.tech",
  "morph-l2": "https://rpc.morphl2.io",
  mantle: "https://mantle-rpc.publicnode.com",
  celo: "https://celo-rpc.publicnode.com",
  kava: "https://kava-evm-rpc.publicnode.com",
  cronos: "https://cronos-evm-rpc.publicnode.com",
  unichain: "https://unichain-rpc.publicnode.com",
  "world-chain": "https://worldchain-mainnet.g.alchemy.com/public",
  hyperevm: "https://rpc.hyperliquid.xyz/evm",
  sonic: "https://sonic-rpc.publicnode.com",
  scroll: "https://scroll-rpc.publicnode.com",
  linea: "https://linea-rpc.publicnode.com",
  mode: "https://mainnet.mode.network",
  fraxtal: "https://fraxtal-rpc.publicnode.com",
  xdai: "https://gnosis-rpc.publicnode.com",
  berachain: "https://berachain-rpc.publicnode.com",
  "klay-token": "https://public-en.node.kaia.io",
  "metis-andromeda": "https://metis-rpc.publicnode.com",
  "manta-pacific": "https://pacific-rpc.manta.network/http",
  "sei-v2": "https://sei-evm-rpc.publicnode.com",
  aurora: "https://mainnet.aurora.dev",
  "plume-network": "https://rpc.plume.org",
  megaeth: "https://mainnet.megaeth.com/rpc",
  stable: "https://rpc.stable.xyz",
  tempo: "https://rpc.tempo.xyz",
  tron: "https://api.trongrid.io/jsonrpc",
};
