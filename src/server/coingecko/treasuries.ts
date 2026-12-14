import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/** A public company holding SOL in its treasury. Values are in US dollars. */
export type SolTreasury = { name: string; symbol: string | null; country: string; holdings: number; valueUsd: number; supplyShare: number };

type TreasuryResponse = {
  total_holdings: number;
  total_value_usd: number;
  companies: {
    name: string;
    symbol: string | null;
    country: string;
    total_holdings: number;
    total_current_value_usd: number;
    percentage_of_total_supply: number;
  }[];
};

/** Public companies holding SOL, largest first, with the total they hold between them. */
export async function getSolTreasuries(): Promise<{ totalSol: number; totalUsd: number; companies: SolTreasury[] }> {
  "use cache";
  cacheLife("listings");

  const data = await coingecko<TreasuryResponse>("/companies/public_treasury/solana");
  return {
    totalSol: data.total_holdings,
    totalUsd: data.total_value_usd,
    companies: data.companies.map((company) => ({
      name: company.name,
      symbol: company.symbol,
      country: company.country,
      holdings: company.total_holdings,
      valueUsd: company.total_current_value_usd,
      supplyShare: company.percentage_of_total_supply,
    })),
  };
}
