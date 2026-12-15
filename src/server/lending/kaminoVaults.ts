import "server-only";

import { cacheLife } from "next/cache";
import type { LendingAsset } from "@/lib/lendingAssets";
import { getSolanaMints } from "@/server/coingecko/listings";
import { BPS_PER_PERCENT } from "@/lib/units";
import { getFreshPrices } from "@/server/coingecko/prices";
import { readJson } from "@/server/http";
import { MIN_SUPPLIED_USD } from "./rates";

const API_URL = "https://api.kamino.finance/kvaults";

type Vault = { address: string; state: { name: string; tokenMint: string; performanceFeeBps: number; managementFeeBps: number } };
/** Numbers arrive as strings; APYs are fractions, 0.0638 meaning 6.38%. Token amounts are in the vault's token. */
type VaultMetrics = {
  kvault: string;
  apy: string;
  apyFarmRewards: string;
  apy7d: string;
  apy30d: string;
  apy90d: string;
  tokensInvested: string;
  tokensAvailable: string;
  queuedTokenAmount: string;
  numberOfHolders: number;
};

/** A curated vault spreads deposits of one token across Kamino lending markets, chosen by an outside curator, who takes
the fees. APYs are percent and after the curator's fees: `apy` is the current lending rate, `rewardsApy` the farm
rewards on top, and the 7-, 30- and 90-day figures are what the vault earned over those periods, rewards included. */
export type CuratedVault = {
  address: string;
  name: string;
  apy: number;
  rewardsApy: number;
  apy7d: number;
  apy30d: number;
  apy90d: number;
  performanceFee: number;
  managementFee: number;
  sizeUsd: number;
  queuedUsd: number;
  holders: number;
};

async function getLiveVaults(): Promise<Vault[]> {
  "use cache";
  cacheLife("listings");

  return readJson<Vault[]>("Kamino", `${API_URL}/vaults?type=live`);
}

async function getVaultMetrics(addresses: string[]): Promise<VaultMetrics[]> {
  "use cache";
  cacheLife("market");

  if (!addresses.length) return [];
  const url = new URL(`${API_URL}/vaults/metrics`);
  url.searchParams.set("pubkeys", addresses.join(","));
  return (await readJson<{ result: VaultMetrics[] }>("Kamino", url)).result;
}

const percent = (fraction: string) => Number(fraction) * 100;

/** Live curated vaults that take this token, at least as large as the lending markets shown, best current APY first.
Vaults cannot be sized without the token's mint and a fresh price, so either missing is a failed read, not "no vaults". */
export async function getAssetVaults(asset: LendingAsset): Promise<CuratedVault[]> {
  const [mints, prices, vaults] = await Promise.all([getSolanaMints([asset.coinId]), getFreshPrices([asset.coinId]), getLiveVaults()]);
  const mint = mints[asset.coinId];
  const priceUsd = prices[asset.coinId]?.usd;
  if (!mint) throw new Error(`No Solana mint listed for ${asset.label}`);
  if (priceUsd === undefined) throw new Error(`No fresh price for ${asset.label}`);
  const forAsset = vaults.filter((vault) => vault.state.tokenMint === mint);
  const metrics = new Map((await getVaultMetrics(forAsset.map((vault) => vault.address))).map((entry) => [entry.kvault, entry]));
  return forAsset
    .flatMap((vault) => {
      const entry = metrics.get(vault.address);
      if (!entry) return [];
      return {
        address: vault.address,
        name: vault.state.name,
        apy: percent(entry.apy),
        rewardsApy: percent(entry.apyFarmRewards),
        apy7d: percent(entry.apy7d),
        apy30d: percent(entry.apy30d),
        apy90d: percent(entry.apy90d),
        performanceFee: vault.state.performanceFeeBps / BPS_PER_PERCENT,
        managementFee: vault.state.managementFeeBps / BPS_PER_PERCENT,
        sizeUsd: (Number(entry.tokensInvested) + Number(entry.tokensAvailable)) * priceUsd,
        queuedUsd: Number(entry.queuedTokenAmount) * priceUsd,
        holders: entry.numberOfHolders,
      };
    })
    .filter((vault) => vault.sizeUsd >= MIN_SUPPLIED_USD)
    .sort((a, b) => b.apy + b.rewardsApy - (a.apy + a.rewardsApy));
}
