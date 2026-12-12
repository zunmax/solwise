import "server-only";

import { cacheLife } from "next/cache";
import { readJson } from "@/server/http";
import type { LendingReserve } from "./types";

/** Project 0 runs the marginfi v2 lending program. `venue=P0` leaves out the Kamino and Jupiter banks it also lists. */
const API_URL = "https://ai.0.xyz/v1/banks?venue=P0";

/** Rates are percent APY. Sizes come only in dollars, at Project 0's own price. */
type Bank = {
  address: string;
  mint: string;
  operational_state: string;
  price_usd: string;
  rates: { deposit_apy_pct: number; lending_emissions_apy_pct: number; borrow_apy_pct: number; utilization_pct: number };
  size: { deposits_usd: string; borrows_usd: string; available_liquidity_usd: string };
  /** The share of a deposit's value that counts towards borrowing, which works as the maximum LTV. */
  weights: { asset_weight_init: number };
};

export async function getProject0Reserves(): Promise<LendingReserve[]> {
  "use cache";
  cacheLife("market");

  const { banks } = await readJson<{ banks: Bank[] }>("Project 0", API_URL);
  return banks
    .filter((bank) => bank.operational_state === "Operational" && Number(bank.price_usd) > 0)
    .map((bank) => {
      const price = Number(bank.price_usd);
      return {
        protocol: "Project 0",
        market: "Main",
        primaryMarket: true,
        address: bank.address,
        mint: bank.mint,
        supplyApy: bank.rates.deposit_apy_pct + bank.rates.lending_emissions_apy_pct,
        rewardsApy: bank.rates.lending_emissions_apy_pct,
        supplyApy7d: null,
        borrowApy: bank.rates.borrow_apy_pct,
        utilization: bank.rates.utilization_pct,
        maxLtv: bank.weights.asset_weight_init,
        suppliedTokens: Number(bank.size.deposits_usd) / price,
        availableTokens: Number(bank.size.available_liquidity_usd) / price,
        borrowedTokens: Number(bank.size.borrows_usd) / price,
        interestCut: null,
      };
    });
}
