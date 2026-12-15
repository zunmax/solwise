import "server-only";

import { isReliable, measuredBasis } from "@/lib/annualYield";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { DOLLAR_WINDOW_DAYS, getDollarYields, getYieldDollars } from "@/server/staking/yieldDollars";
import type { Opportunity, SourceResult } from "../types";

/** A token's size on Solana: the supply of its Solana mint at its price, not its market cap across every chain. */
async function getSolanaValues(mints: string[]): Promise<(mint: string) => number | null> {
  const onchain = await getOnchainTokens(mints);
  return (mint) => onchain[mint]?.solanaValueUsd ?? null;
}

export async function yieldDollarSource(): Promise<SourceResult> {
  const tokens = await getYieldDollars();
  const [yields, solanaValue] = await Promise.all([getDollarYields(tokens), getSolanaValues(tokens.map((token) => token.mint))]);
  const rows = tokens.map((token): Opportunity => {
    const measured = yields[token.mint] ?? null;
    return {
      id: `dollar-${token.mint}`,
      kind: "yield-dollar",
      name: token.name,
      platform: "Yield-bearing dollar",
      exposure: "dollar",
      apy: isReliable(measured) ? measured.apy : null,
      rewardsApy: null,
      apy7d: null,
      apyBasis: measuredBasis(measured, `${DOLLAR_WINDOW_DAYS}-day yield`),
      apyUncertainty: isReliable(measured) ? measured.uncertainty : undefined,
      fees: null,
      sizeUsd: solanaValue(token.mint),
      exit: { kind: "sell", liquidityUsd: null },
      heldMint: token.mint,
      underlyingMints: [],
      underlyingLabels: [],
      marketExposed: false,
      address: token.mint,
    };
  });
  return { rows };
}
