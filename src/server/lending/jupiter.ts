import "server-only";

import { cacheLife } from "next/cache";
import { aprToApy } from "@/lib/annualYield";
import { readJson } from "@/server/http";
import type { LendingReserve } from "./types";

const API_URL = "https://api.jup.ag/lend/v1";
/** Rates are basis points of APR: 383 means 3.83% a year before compounding. */
const BPS_PER_PERCENT = 100;
/** Collateral factors are per mille: 800 means 80%. */
const FACTOR_SCALE = 1000;

type Token = { address: string; decimals: number };
type EarnToken = { address: string; asset: Token; supplyRate: string; rewardsRate: string; totalAssets: string };
type Vault = {
  supplyToken: Token;
  borrowToken: Token;
  borrowRate: string;
  collateralFactor: string;
  totalSupply: string;
  totalBorrow: string;
};

const toAmount = (raw: string, token: Token) => Number(raw) / 10 ** token.decimals;

/**
 * Earn pays the supply rate plus a reward rate that builds up in the receipt token's price. Borrowing goes through
 * vaults, one per collateral and debt pair; the debt token's rate and the collateral's LTV differ per vault, so a
 * token gets its lowest borrow rate and highest LTV. Tokens taken only as collateral earn nothing. */
function toReserves(earnTokens: EarnToken[], vaults: Vault[]): LendingReserve[] {
  const earnByMint = new Map(earnTokens.map((token) => [token.asset.address, token]));
  const mints = new Set([...earnByMint.keys(), ...vaults.flatMap((vault) => [vault.supplyToken.address, vault.borrowToken.address])]);
  return [...mints].map((mint) => {
    const earn = earnByMint.get(mint);
    const asDebt = vaults.filter((vault) => vault.borrowToken.address === mint);
    const asCollateral = vaults.filter((vault) => vault.supplyToken.address === mint);
    const borrowRates = asDebt.map((vault) => Number(vault.borrowRate));
    const factors = asCollateral.map((vault) => Number(vault.collateralFactor) / FACTOR_SCALE);
    return {
      protocol: "Jupiter Lend",
      market: earn ? "Earn" : "Vaults",
      address: earn?.address ?? mint,
      mint,
      supplyApy: earn ? aprToApy((Number(earn.supplyRate) + Number(earn.rewardsRate)) / BPS_PER_PERCENT) : null,
      borrowApy: borrowRates.length ? aprToApy(Math.min(...borrowRates) / BPS_PER_PERCENT) : null,
      utilization: null,
      maxLtv: factors.length ? Math.max(...factors) : null,
      suppliedTokens: earn
        ? toAmount(earn.totalAssets, earn.asset)
        : asCollateral.reduce((sum, vault) => sum + toAmount(vault.totalSupply, vault.supplyToken), 0),
      /** Vault debt is drawn from a liquidity layer that also holds vault collateral, so it can exceed Earn deposits. */
      borrowedTokens: null,
      interestCut: null,
    };
  });
}

/** Keyless access allows about one request every two seconds, so the two lists are fetched one after the other. */
export async function getJupiterReserves(): Promise<LendingReserve[]> {
  "use cache";
  cacheLife("market");

  const earnTokens = await readJson<EarnToken[]>("Jupiter Lend", `${API_URL}/earn/tokens`);
  const vaults = await readJson<Vault[]>("Jupiter Lend", `${API_URL}/borrow/vaults`);
  return toReserves(earnTokens, vaults);
}
