import "server-only";

import { cacheLife } from "next/cache";
import { readJson } from "@/server/http";

/** Jupiter Lend's API. Keyless access allows one request every two seconds, so each list is read once and shared. */
export const JUPITER_LEND_API = "https://api.jup.ag/lend/v1";

export type JupiterToken = { address: string; symbol: string; uiSymbol: string; decimals: number; price: string };

/** A borrow vault: one collateral token and one debt token, with the debt token's rate and the vault's oracle price. */
export type JupiterVault = {
  id: number;
  supplyToken: JupiterToken;
  borrowToken: JupiterToken;
  /** Basis points of APR. */
  borrowRate: string;
  /** Per mille: 800 means 80%. */
  collateralFactor: string;
  liquidationThreshold: string;
  totalSupply: string;
  totalBorrow: string;
  /** Debt tokens per collateral token, scaled by 10^15 whatever the token decimals. */
  oraclePriceLiquidate: string;
  /** Collateral feeds are multiplied in; a feed for the debt token is divided, which the API marks as inverted. */
  oracleSources: { invert: boolean }[];
};

/** Every borrow vault with its tokens' prices, read once for the lending rates and the wallets' loans alike. */
export async function getJupiterVaults(): Promise<JupiterVault[]> {
  "use cache";
  cacheLife("loans");

  return readJson<JupiterVault[]>("Jupiter Lend", `${JUPITER_LEND_API}/borrow/vaults`);
}
