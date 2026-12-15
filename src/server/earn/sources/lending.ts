import "server-only";

import { isReliable } from "@/lib/annualYield";
import { LENDING_ASSETS } from "@/lib/lendingAssets";
import { settled } from "@/server/dataFailure";
import { getAssetRates } from "@/server/lending/rates";
import { getLiquidStakingTokens, getStakingYields } from "@/server/staking/liquidStaking";
import type { Exposure, Opportunity, SourceResult } from "../types";

/** A yield below this rounds to 0.00%, so the market is not listed; a lent staking token's own staking yield counts toward it. */
const MIN_LISTED_APY = 0.005;

/** Measured staking yield by mint for SOL lending, where a staking token keeps earning while lent out. Platforms quote
the lending rate alone, so without it a JitoSOL deposit would rank far below plain SOL. */
async function getLentStakingYields(exposure: Exposure): Promise<Record<string, number>> {
  if (exposure !== "sol") return {};
  const yields = await getStakingYields(await getLiquidStakingTokens());
  return Object.fromEntries(Object.entries(yields).flatMap(([mint, measured]) => (isReliable(measured) ? [[mint, measured.apy]] : [])));
}

/** Each asset settles on its own, so one asset that cannot be read is named as unavailable and the others still list. */
export async function lendingSource(exposure: Exposure): Promise<SourceResult> {
  const assets = LENDING_ASSETS.filter((asset) => asset.exposure === exposure);
  const [results, stakingYields] = await Promise.all([
    Promise.all(assets.map((asset) => settled(getAssetRates(asset)))),
    getLentStakingYields(exposure),
  ]);
  const rows = assets.flatMap((asset, index) => {
    const result = results[index];
    if (result.status !== "ok") return [];
    const { mint, reserves } = result.value;
    const staking = stakingYields[mint] ?? 0;
    return reserves
      .filter((reserve) => reserve.supplyApy !== null && reserve.supplyApy + staking >= MIN_LISTED_APY)
      .map(
        (reserve): Opportunity => ({
          id: `lend-${reserve.address}`,
          kind: "lending",
          name: `Lend ${asset.label}`,
          platform: `${reserve.protocol}, ${reserve.market} market`,
          exposure,
          apy: reserve.supplyApy! + staking,
          rewardsApy: reserve.rewardsApy,
          stakingApy: staking || undefined,
          apy7d: reserve.supplyApy7d === null ? null : reserve.supplyApy7d + staking,
          apyBasis: staking ? `Supply rate + ${asset.label} staking` : "Supply rate",
          fees: reserve.interestCut === null ? null : [{ label: "Protocol cut of interest", percent: reserve.interestCut, applies: "yield" }],
          sizeUsd: reserve.suppliedUsd,
          exit: { kind: "withdraw", availableUsd: reserve.availableUsd, utilization: reserve.utilization, queuedUsd: null },
          heldMint: null,
          underlyingMints: [mint],
          underlyingLabels: [asset.label],
          isolatedMarket: reserve.primaryMarket ? undefined : true,
          marketExposed: false,
          address: reserve.address,
        }),
      );
  });
  const unavailable = assets.flatMap((asset, index) => {
    const result = results[index];
    return result.status === "ok" ? result.value.unavailable : [`Lending ${asset.label}`];
  });
  return { rows, unavailable: [...new Set(unavailable)] };
}
