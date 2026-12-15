import "server-only";

import { cacheLife } from "next/cache";
import { healthFactor } from "@/lib/loanHealth";
import { readJson } from "@/server/http";
import { getJupiterVaults, JUPITER_LEND_API, type JupiterVault } from "@/server/lending/jupiterVaults";
import type { Loan } from "./types";

/** Oracle prices are debt tokens per collateral token, scaled by 10^15 whatever the token decimals. */
const ORACLE_SCALE = 1e15;
const THRESHOLD_SCALE = 1000;
const DUST_DEBT = 0.01;

type Position = { id: number; vaultId: number; supply: string; borrow: string };

async function getPositions(wallet: string): Promise<Position[]> {
  "use cache";
  cacheLife("loans");

  return readJson<Position[]>("Jupiter Lend", `${JUPITER_LEND_API}/borrow/positions?users=${wallet}`);
}

/** The wallet's vault positions, each with its vault. */
async function getVaultPositions(wallet: string): Promise<{ position: Position; vault: JupiterVault }[]> {
  const [vaults, positions] = await Promise.all([getJupiterVaults(), getPositions(wallet)]);
  const vaultById = new Map(vaults.map((vault) => [vault.id, vault]));
  return positions.map((position) => {
    const vault = vaultById.get(position.vaultId);
    if (!vault) throw new Error(`Jupiter Lend vault ${position.vaultId} is missing from the vault list`);
    return { position, vault };
  });
}

/** Collateral is priced in the debt token at the vault's liquidation price, then in dollars at the debt token's price. */
function amounts(position: Position, vault: JupiterVault) {
  const { supplyToken, borrowToken } = vault;
  const collateralAmount = Number(position.supply) / 10 ** supplyToken.decimals;
  const debtAmount = Number(position.borrow) / 10 ** borrowToken.decimals;
  const debtPrice = Number(borrowToken.price);
  const collateralUsd = collateralAmount * (Number(vault.oraclePriceLiquidate) / ORACLE_SCALE) * debtPrice;
  return { collateralAmount, debtAmount, collateralUsd, debtUsd: debtAmount * debtPrice };
}

function toLoan(position: Position, vault: JupiterVault): Loan {
  const { supplyToken, borrowToken } = vault;
  const { collateralAmount, debtAmount, collateralUsd, debtUsd } = amounts(position, vault);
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
  return (await getVaultPositions(wallet)).flatMap(({ position, vault }) =>
    Number(position.borrow) / 10 ** vault.borrowToken.decimals >= DUST_DEBT ? [toLoan(position, vault)] : [],
  );
}

/** What the wallet's vault positions are worth in dollars, collateral less debt, including positions with no debt. */
export async function getJupiterDepositsUsd(wallet: string): Promise<number> {
  return (await getVaultPositions(wallet)).reduce((sum, { position, vault }) => {
    const { collateralUsd, debtUsd } = amounts(position, vault);
    return sum + collateralUsd - debtUsd;
  }, 0);
}
