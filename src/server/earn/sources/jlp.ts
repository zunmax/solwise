import "server-only";

import { formatPercent } from "@/lib/format";
import { orNull } from "@/server/dataFailure";
import { getSolanaMints } from "@/server/coingecko/listings";
import { getJlpFees, getJlpPool, type JlpFees } from "@/server/perps/jlp";
import type { Fee, SourceResult } from "../types";

const JLP_COIN_ID = "jupiter-perpetuals-liquidity-provider-token";

function jlpFees(fees: JlpFees): Fee[] {
  const weightTax = `up to ${formatPercent(fees.maxWeightTax)} more or less by how far the token moves the pool from its target weights`;
  return [
    { label: "Jupiter's share of pool fees", percent: fees.protocolShare, applies: "yield" },
    { label: "Mint JLP", percent: fees.mintBurnFee, applies: "deposit", note: weightTax },
    { label: "Burn JLP", percent: fees.mintBurnFee, applies: "withdraw", note: weightTax },
  ];
}

export async function jlpSource(): Promise<SourceResult> {
  /** The fee read only fills the fee column, so its failure shows "Not read" instead of hiding JLP. */
  const [pool, fees, mints] = await Promise.all([getJlpPool(), orNull(getJlpFees()), getSolanaMints([JLP_COIN_ID])]);
  const mint = mints[JLP_COIN_ID];
  if (!mint) throw new Error("No Solana mint listed for JLP");
  /** Jupiter keeps custodies it has emptied, at 0% weight; they are not in the basket. */
  const basket = pool.assets.filter((asset) => asset.weight > 0);
  return {
    rows: [
      {
        id: `perp-${mint}`,
        kind: "perp-lp",
        name: "JLP",
        platform: "Jupiter Perps liquidity",
        exposure: "mixed",
        apy: pool.apy,
        rewardsApy: null,
        apy7d: null,
        apyBasis: "Fees only, stated by Jupiter",
        fees: fees && jlpFees(fees),
        sizeUsd: pool.aumUsd,
        exit: { kind: "sell", liquidityUsd: null },
        heldMint: mint,
        underlyingMints: basket.map((asset) => asset.mint),
        underlyingLabels: basket.map((asset) => asset.symbol),
        marketExposed: true,
        address: mint,
      },
    ],
  };
}
