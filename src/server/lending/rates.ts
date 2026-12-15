import "server-only";

import type { LendingAsset } from "@/lib/lendingAssets";
import { orNull, section } from "@/server/dataFailure";
import { getSolanaMints } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getJupiterReserves } from "./jupiter";
import { getKaminoReserves } from "./kamino";
import { getProject0Reserves } from "./project0";
import { getSaveReserves } from "./save";
import type { LendingProtocol, LendingReserve } from "./types";

/** Smaller reserves are too thin to lend into or borrow from in size; one deposit would move their rate. */
export const MIN_SUPPLIED_USD = 500_000;
/**
 * Fully borrowed reserves cannot be withdrawn from or borrowed, and those stuck with bad debt quote the top of the rate
 * curve, so a rate there is not one anyone can get. */
const MAX_UTILIZATION = 99.9;

const LENDING_PLATFORMS: { protocol: LendingProtocol; load: () => Promise<LendingReserve[]> }[] = [
  { protocol: "Kamino", load: getKaminoReserves },
  { protocol: "Jupiter Lend", load: getJupiterReserves },
  { protocol: "Save", load: getSaveReserves },
  { protocol: "Project 0", load: getProject0Reserves },
];

/** A supply rate below this rounds to 0.00% and is not worth calling the best place to lend. */
const MIN_PAYING_APY = 0.005;

type PricedReserve = LendingReserve & { suppliedUsd: number | null; borrowedUsd: number | null; availableUsd: number | null };
/**
 * Without a fresh CoinGecko price the reserves' dollar sizes are null and no size floor applies. `bestLend` and
 * `cheapestBorrow` are null when no market pays to lend or lends this token. */
export type AssetRates = {
  mint: string;
  reserves: PricedReserve[];
  bestLend: PricedReserve | null;
  cheapestBorrow: PricedReserve | null;
  unavailable: LendingProtocol[];
};

/**
 * Every platform's reserves for one asset, priced with CoinGecko and sorted by supply APY. A platform whose API fails
 * is named in `unavailable` instead of disappearing, so it never looks as if it offers nothing. */
export async function getAssetRates(asset: LendingAsset): Promise<AssetRates> {
  const [mints, prices, ...platforms] = await Promise.all([
    getSolanaMints([asset.coinId]),
    /** The price only sizes the reserves, so a failed read leaves their sizes unknown instead of hiding the rates. */
    orNull(getFreshPrices([asset.coinId])),
    ...LENDING_PLATFORMS.map((platform) => section(platform.load())),
  ]);
  const mint = mints[asset.coinId];
  if (!mint) throw new Error(`No Solana mint listed for ${asset.label}`);
  const priceUsd = prices?.[asset.coinId]?.usd ?? null;
  const reserves = platforms
    .flatMap((platform) => (platform.status === "ok" ? platform.items : []))
    .filter((reserve) => reserve.mint === mint && (reserve.utilization === null || reserve.utilization < MAX_UTILIZATION))
    .map((reserve) => ({
      ...reserve,
      /** A zero borrow rate means borrowing is switched off for this reserve. */
      borrowApy: reserve.borrowApy ? reserve.borrowApy : null,
      suppliedUsd: priceUsd === null ? null : reserve.suppliedTokens * priceUsd,
      borrowedUsd: priceUsd === null || reserve.borrowedTokens === null ? null : reserve.borrowedTokens * priceUsd,
      availableUsd: priceUsd === null || reserve.availableTokens === null ? null : reserve.availableTokens * priceUsd,
    }))
    .filter((reserve) => reserve.suppliedUsd === null || reserve.suppliedUsd >= MIN_SUPPLIED_USD)
    .sort((a, b) => (b.supplyApy ?? -1) - (a.supplyApy ?? -1));
  const bestLend = reserves[0]?.supplyApy != null && reserves[0].supplyApy >= MIN_PAYING_APY ? reserves[0] : null;
  const cheapestBorrow = reserves.reduce<PricedReserve | null>(
    (cheapest, reserve) =>
      reserve.borrowApy !== null && (cheapest === null || reserve.borrowApy < cheapest.borrowApy!) ? reserve : cheapest,
    null,
  );
  return {
    mint,
    reserves,
    bestLend,
    cheapestBorrow,
    unavailable: LENDING_PLATFORMS.filter((_, index) => platforms[index].status === "unavailable").map((platform) => platform.protocol),
  };
}
