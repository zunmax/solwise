import "server-only";

import { cacheLife } from "next/cache";
import { healthFactor } from "@/lib/loanHealth";
import { readJson } from "@/server/http";
import type { Loan } from "./types";

const API_URL = "https://lite-api.jup.ag/lend/v1/borrow";
/** Oracle prices are debt tokens per collateral token, scaled by 10^15 whatever the token decimals. */
const ORACLE_SCALE = 1e15;
const THRESHOLD_SCALE = 1000;
const DUST_DEBT = 0.01;

type VaultToken = { address: string; symbol: string; uiSymbol: string; decimals: number; price: string };
type Vault = {
  id: number;
  supplyToken: VaultToken;
  borrowToken: VaultToken;
  liquidationThreshold: string;
  oraclePriceLiquidate: string;
  /** Collateral feeds are multiplied in; a feed for the debt token is divided, which the API marks as inverted. */
  oracleSources: { invert: boolean }[];
};
type Position = { id: number; vaultId: number; supply: string; borrow: string };

async function getVaults(): Promise<Vault[]> {
  "use cache";
  cacheLife("loans");

  return readJson<Vault[]>("Jupiter Lend", `${API_URL}/vaults`);
}

function toLoan(position: Position, vault: Vault): Loan {
  const { supplyToken, borrowToken } = vault;
  const collateralAmount = Number(position.supply) / 10 ** supplyToken.decimals;
  const debtAmount = Number(position.borrow) / 10 ** borrowToken.decimals;
  const debtTokensPerCollateral = Number(vault.oraclePriceLiquidate) / ORACLE_SCALE;
  const debtPrice = Number(borrowToken.price);
  const collateralUsd = collateralAmount * debtTokensPerCollateral * debtPrice;
  const debtUsd = debtAmount * debtPrice;
  const liquidationThreshold = Number(vault.liquidationThreshold) / THRESHOLD_SCALE;
  return {
    id: `${position.vaultId}-${position.id}`,
    protocol: "Jupiter Lend",
    record: { kind: "position", vault: position.vaultId, position: position.id },
    collateral: [
      { mint: supplyToken.address, symbol: supplyToken.uiSymbol, amount: collateralAmount, valueUsd: collateralUsd },
    ],
    debt: [{ mint: borrowToken.address, symbol: borrowToken.uiSymbol, amount: debtAmount, valueUsd: debtUsd }],
    collateralUsd,
    debtUsd,
    liquidationThreshold,
    health: healthFactor({ collateralUsd, debtUsd, liquidationThreshold }),
    debtHasPriceFeed: vault.oracleSources.some((source) => source.invert),
  };
}

export async function getJupiterLoans(wallet: string): Promise<Loan[]> {
  "use cache";
  cacheLife("loans");

  const [vaults, positions] = await Promise.all([
    getVaults(),
    readJson<Position[]>("Jupiter Lend", `${API_URL}/positions?users=${wallet}`),
  ]);
  const vaultById = new Map(vaults.map((vault) => [vault.id, vault]));
  return positions.flatMap((position) => {
    const vault = vaultById.get(position.vaultId);
    if (!vault) throw new Error(`Jupiter Lend vault ${position.vaultId} is missing from the vault list`);
    return Number(position.borrow) / 10 ** vault.borrowToken.decimals >= DUST_DEBT ? [toLoan(position, vault)] : [];
  });
}
