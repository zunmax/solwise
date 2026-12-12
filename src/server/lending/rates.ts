import "server-only";

import type { LendingAsset } from "@/lib/lendingAssets";
import { section } from "@/server/apiResponse";
import { getSolanaMints } from "@/server/coingecko/listings";
import { getFreshPrices } from "@/server/coingecko/prices";
import { getJupiterReserves } from "./jupiter";
import { getKaminoReserves } from "./kamino";
import { getProject0Reserves } from "./project0";
import { getSaveReserves } from "./save";
import type { LendingProtocol, LendingReserve } from "./types";

/** Smaller reserves are too thin to lend into or borrow from in size; one deposit would move their rate. */
export const MIN_SUPPLIED_USD = 500_000;

/** `coinId` is the platform's own token on CoinGecko, which carries its total value locked. Project 0 has none. */
export const LENDING_PLATFORMS: { protocol: LendingProtocol; coinId: string | null; note?: string; load: () => Promise<LendingReserve[]> }[] = [
  { protocol: "Kamino", coinId: "kamino", load: getKaminoReserves },
  { protocol: "Jupiter Lend", coinId: "jupiter-exchange-solana", note: "Token and TVL cover all of Jupiter", load: getJupiterReserves },
  { protocol: "Save", coinId: "save", load: getSaveReserves },
  { protocol: "Project 0", coinId: null, note: "No token on CoinGecko", load: getProject0Reserves },
];

export type PricedReserve = LendingReserve & { suppliedUsd: number | null; borrowedUsd: number | null };
/** `priceUsd` is null when CoinGecko has no fresh price; sizes are then unknown and no size floor applies. */
export type AssetRates = { mint: string; priceUsd: number | null; reserves: PricedReserve[]; unavailable: LendingProtocol[] };

/**
 * Every platform's reserves for one asset, priced with CoinGecko and sorted by supply APY. A platform whose API fails
 * is named in `unavailable` instead of disappearing, so it never looks as if it offers nothing. */
export async function getAssetRates(asset: LendingAsset): Promise<AssetRates> {
  const [mints, prices, ...platforms] = await Promise.all([
    getSolanaMints([asset.coinId]),
    getFreshPrices([asset.coinId]),
    ...LENDING_PLATFORMS.map((platform) => section(platform.load())),
  ]);
  const mint = mints[asset.coinId];
  if (!mint) throw new Error(`No Solana mint listed for ${asset.label}`);
  const priceUsd = prices[asset.coinId]?.usd ?? null;
  const reserves = platforms
    .flatMap((platform) => (platform.status === "ok" ? platform.items : []))
    .filter((reserve) => reserve.mint === mint)
    .map((reserve) => ({
      ...reserve,
      suppliedUsd: priceUsd === null ? null : reserve.suppliedTokens * priceUsd,
      borrowedUsd: priceUsd === null || reserve.borrowedTokens === null ? null : reserve.borrowedTokens * priceUsd,
    }))
    .filter((reserve) => reserve.suppliedUsd === null || reserve.suppliedUsd >= MIN_SUPPLIED_USD)
    .sort((a, b) => (b.supplyApy ?? -1) - (a.supplyApy ?? -1));
  return {
    mint,
    priceUsd,
    reserves,
    unavailable: LENDING_PLATFORMS.filter((_, index) => platforms[index].status === "unavailable").map((platform) => platform.protocol),
  };
}
