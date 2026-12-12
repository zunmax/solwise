/**
 * Solana DeFi platforms behind the yield finder's options, by the CoinGecko id of their own token, which carries the
 * platform's total value locked. Hylo, Exponent and Project 0 have no token on CoinGecko. */
export const EARN_PLATFORMS = [
  { name: "Kamino", coinId: "kamino", does: "Lending and vaults" },
  { name: "Jupiter", coinId: "jupiter-exchange-solana", does: "Lend, JLP and more; TVL covers all of Jupiter" },
  { name: "Sanctum", coinId: "sanctum-2", does: "Liquid staking" },
  { name: "Jito", coinId: "jito-governance-token", does: "Liquid staking" },
  { name: "Raydium", coinId: "raydium", does: "DEX pools" },
  { name: "Orca", coinId: "orca", does: "DEX pools" },
  { name: "Meteora", coinId: "meteora", does: "DEX pools" },
  { name: "Huma", coinId: "huma-finance", does: "Yield-bearing dollar (PST)" },
  { name: "Solstice", coinId: "solstice", does: "Yield-bearing dollar (eUSX)" },
  { name: "Save", coinId: "save", does: "Lending" },
] as const;

/** Option platform labels start with the platform's name, such as "Kamino, Main market" or "Orca Whirlpool". */
export const platformCoinId = (platform: string): string | null =>
  EARN_PLATFORMS.find((entry) => platform.startsWith(entry.name))?.coinId ?? null;
