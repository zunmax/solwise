import "server-only";

import { LENDING_ASSETS } from "@/lib/lendingAssets";
import { getSolanaMints } from "@/server/coingecko/listings";
import { settled } from "@/server/dataFailure";
import { getAssetVaults } from "@/server/lending/kaminoVaults";
import type { Exposure, Fee, Opportunity, SourceResult } from "../types";

/** Kamino publishes both curator fees for every vault, so a vault with neither charges none: an empty list, not null. */
function vaultFees(performance: number, management: number): Fee[] {
  const fees: Fee[] = [];
  if (performance > 0) fees.push({ label: "Curator share of yield", percent: performance, applies: "yield" });
  if (management > 0) fees.push({ label: "Curator fee a year", percent: management, applies: "year" });
  return fees;
}

export async function vaultSource(exposure: Exposure): Promise<SourceResult> {
  const assets = LENDING_ASSETS.filter((asset) => asset.exposure === exposure);
  const [mints, vaults] = await Promise.all([
    getSolanaMints(assets.map((asset) => asset.coinId)),
    Promise.all(assets.map((asset) => settled(getAssetVaults(asset)))),
  ]);
  const rows = assets.flatMap((asset, index) => {
    const read = vaults[index];
    return (read.status === "ok" ? read.value : []).map(
      (vault): Opportunity => ({
        id: `vault-${vault.address}`,
        kind: "vault",
        name: vault.name,
        platform: "Kamino curated vault",
        exposure,
        apy: vault.apy + vault.rewardsApy,
        rewardsApy: vault.rewardsApy,
        apy7d: vault.apy7d,
        apyBasis: "Rate after curator fees",
        fees: vaultFees(vault.performanceFee, vault.managementFee),
        sizeUsd: vault.sizeUsd,
        /** A vault withdraws from the markets it lends into, so what can leave at once depends on them; a queue shows strain. */
        exit: { kind: "withdraw", availableUsd: null, utilization: null, queuedUsd: vault.queuedUsd },
        heldMint: null,
        underlyingMints: mints[asset.coinId] ? [mints[asset.coinId]] : [],
        underlyingLabels: mints[asset.coinId] ? [asset.label] : [],
        marketExposed: false,
        address: vault.address,
      }),
    );
  });
  return { rows, unavailable: assets.filter((_, index) => vaults[index].status === "unavailable").map((asset) => `Kamino vaults for ${asset.label}`) };
}
