import "server-only";

import { isReliable, isSteady, type FittedYield } from "@/lib/annualYield";
import { formatDate } from "@/lib/format";
import { LENDING_ASSETS } from "@/lib/lendingAssets";
import { getDollarStablecoinIds, getSolanaMints } from "@/server/coingecko/listings";
import { getFixedYieldMarkets } from "@/server/fixedYield/exponent";
import { getHyloState } from "@/server/hylo/state";
import { getAssetVaults } from "@/server/lending/kaminoVaults";
import { getAssetRates } from "@/server/lending/rates";
import { getPoolFees } from "@/server/lp/poolFees";
import { getAverageVolumes, getTopPools, rankPools, VOLUME_DAYS } from "@/server/lp/poolYields";
import { getJlpPool } from "@/server/perps/jlp";
import { getLiquidStakingTokens, getStakingYields, STAKING_WINDOW_DAYS } from "@/server/staking/liquidStaking";
import { DOLLAR_WINDOW_DAYS, getDollarYields, getYieldDollars } from "@/server/staking/yieldDollars";
import type { Valuation } from "./tokenRisk";
import type { Exposure, Fee, Opportunity } from "./types";

const JLP_COIN_ID = "jupiter-perpetuals-liquidity-provider-token";
/** A supply rate below this rounds to 0.00%, so the market is not worth listing as a way to earn. */
const MIN_LISTED_APY = 0.005;
const DOLLAR_QUOTES = new Set(["USD", "USDC"]);

/**
 * What one source adds: its opportunities, how each mint they mention should be valued for safety, and mints in
 * trouble (a paused protocol) with the reason. `unavailable` names platforms whose data failed inside the source. */
export type SourceResult = {
  rows: Opportunity[];
  valuations: Record<string, Valuation>;
  incidents?: Record<string, string>;
  unavailable?: string[];
};

/** Why a measured yield is missing: a price too noisy to read, or one that does not rise because yield is paid in tokens. */
function measuredBasis(measured: FittedYield | null, basis: string): string {
  if (isReliable(measured)) return basis;
  if (!measured) return `${basis}: not enough history`;
  return isSteady(measured) ? "Price not rising: yield is paid as extra tokens" : `${basis}: price too noisy to read`;
}

const valuationFor = (exposure: Exposure): Valuation => (exposure === "dollar" ? "usd" : exposure === "sol" ? "sol" : "market");

export async function lendingSource(exposure: Exposure): Promise<SourceResult> {
  const assets = LENDING_ASSETS.filter((asset) => asset.exposure === exposure);
  const results = await Promise.all(assets.map(getAssetRates));
  const rows = assets.flatMap((asset, index) =>
    results[index].reserves
      .filter((reserve) => reserve.supplyApy !== null && reserve.supplyApy >= MIN_LISTED_APY)
      .map(
        (reserve): Opportunity => ({
          id: `lend-${reserve.address}`,
          kind: "lending",
          name: `Lend ${asset.label}`,
          platform: `${reserve.protocol}, ${reserve.market} market`,
          exposure,
          apy: reserve.supplyApy,
          apyBasis: "Current supply rate",
          fees: reserve.interestCut === null ? null : [{ label: "Protocol cut of interest", percent: reserve.interestCut, applies: "yield" }],
          sizeUsd: reserve.suppliedUsd,
          heldMint: null,
          underlyingMints: [results[index].mint],
          underlyingLabels: [asset.label],
          marketExposed: false,
          address: reserve.address,
        }),
      ),
  );
  return {
    rows,
    valuations: Object.fromEntries(results.map((result) => [result.mint, valuationFor(exposure)])),
    unavailable: [...new Set(results.flatMap((result) => result.unavailable))],
  };
}

/** Kamino publishes both curator fees for every vault, so a vault with neither charges none: an empty list, not null. */
function vaultFees(performance: number, management: number): Fee[] {
  const fees: Fee[] = [];
  if (performance > 0) fees.push({ label: "Curator share of yield", percent: performance, applies: "yield" });
  if (management > 0) fees.push({ label: "Curator fee a year", percent: management, applies: "year" });
  return fees;
}

export async function vaultSource(exposure: Exposure): Promise<SourceResult> {
  const assets = LENDING_ASSETS.filter((asset) => asset.exposure === exposure);
  const [mints, vaults] = await Promise.all([getSolanaMints(assets.map((asset) => asset.coinId)), Promise.all(assets.map(getAssetVaults))]);
  const rows = assets.flatMap((asset, index) =>
    vaults[index].map(
      (vault): Opportunity => ({
        id: `vault-${vault.address}`,
        kind: "vault",
        name: vault.name,
        platform: "Kamino curated vault",
        exposure,
        apy: vault.apy + vault.rewardsApy,
        apyBasis: vault.rewardsApy > 0 ? "Current rate plus rewards" : "Current rate",
        fees: vaultFees(vault.performanceFee, vault.managementFee),
        sizeUsd: vault.sizeUsd,
        heldMint: null,
        underlyingMints: mints[asset.coinId] ? [mints[asset.coinId]] : [],
        underlyingLabels: mints[asset.coinId] ? [asset.label] : [],
        marketExposed: false,
        address: vault.address,
      }),
    ),
  );
  return { rows, valuations: Object.fromEntries(Object.values(mints).map((mint) => [mint, valuationFor(exposure)])) };
}

export async function stakingSource(): Promise<SourceResult> {
  const tokens = await getLiquidStakingTokens();
  const yields = await getStakingYields(tokens);
  const rows = tokens.map((token): Opportunity => {
    const measured = yields[token.mint] ?? null;
    return {
      id: `stake-${token.mint}`,
      kind: "staking",
      name: token.name,
      platform: "Liquid staking",
      exposure: "sol",
      apy: isReliable(measured) ? measured.apy : null,
      apyBasis: measuredBasis(measured, `Earned over ${STAKING_WINDOW_DAYS} days, measured in SOL`),
      apyUncertainty: isReliable(measured) ? measured.uncertainty : undefined,
      fees: null,
      sizeUsd: token.marketCapUsd,
      heldMint: token.mint,
      underlyingMints: [],
      underlyingLabels: [],
      marketExposed: false,
      address: token.mint,
    };
  });
  return { rows, valuations: Object.fromEntries(tokens.map((token) => [token.mint, "sol"])) };
}

export async function yieldDollarSource(): Promise<SourceResult> {
  const tokens = await getYieldDollars();
  const yields = await getDollarYields(tokens);
  const rows = tokens.map((token): Opportunity => {
    const measured = yields[token.mint] ?? null;
    return {
      id: `dollar-${token.mint}`,
      kind: "yield-dollar",
      name: token.name,
      platform: "Yield-bearing dollar",
      exposure: "dollar",
      apy: isReliable(measured) ? measured.apy : null,
      apyBasis: measuredBasis(measured, `Earned over ${DOLLAR_WINDOW_DAYS} days`),
      apyUncertainty: isReliable(measured) ? measured.uncertainty : undefined,
      fees: null,
      sizeUsd: token.marketCapUsd,
      heldMint: token.mint,
      underlyingMints: [],
      underlyingLabels: [],
      marketExposed: false,
      address: token.mint,
    };
  });
  return { rows, valuations: Object.fromEntries(tokens.map((token) => [token.mint, "usd"])) };
}

/** A pool is a dollar position when both tokens are dollar stablecoins and a SOL position when both are SOL or SOL staking tokens. */
export async function poolSource(exposure: Exposure): Promise<SourceResult> {
  const [pools, dollarIds, lsts] = await Promise.all([getTopPools(), getDollarStablecoinIds(), getLiquidStakingTokens()]);
  const stable = new Set(dollarIds);
  const solFamily = new Set(["wrapped-solana", ...lsts.map((token) => token.id)]);
  const classify = (base: string, quote: string): Exposure =>
    stable.has(base) && stable.has(quote) ? "dollar" : solFamily.has(base) && solFamily.has(quote) ? "sol" : "mixed";
  const valuationOf = (coinId: string): Valuation => (stable.has(coinId) ? "usd" : solFamily.has(coinId) && coinId !== "wrapped-solana" ? "sol" : "market");
  const chosen = pools.filter((pool) => classify(pool.baseCoinId, pool.quoteCoinId) === exposure);
  const [fees, volumes] = await Promise.all([getPoolFees(chosen.map((pool) => pool.address)), getAverageVolumes(chosen)]);
  const rows = rankPools(chosen, fees, volumes).map(
    (pool): Opportunity => ({
      id: `pool-${pool.address}`,
      kind: "pool",
      name: pool.name,
      platform: pool.fee.kind,
      exposure,
      apy: pool.feeApr,
      apyBasis: `${pool.fee.feeIsMinimum ? "At least: " : ""}fees over ${VOLUME_DAYS} days, before impermanent loss`,
      fees: [
        { label: "Swap fee", percent: pool.fee.feeRate * 100, applies: "swap" },
        { label: "Protocol share of fees", percent: (1 - pool.fee.lpShare) * 100, applies: "yield" },
      ],
      sizeUsd: pool.reserveUsd,
      heldMint: null,
      underlyingMints: [pool.baseMint, pool.quoteMint],
      /** CoinGecko names a pool "BASE / QUOTE", sometimes followed by its fee tier. */
      underlyingLabels: pool.name.split(" / ").map((part) => part.split(" ")[0]),
      marketExposed: exposure === "mixed",
      address: pool.address,
    }),
  );
  const coinIdByMint = Object.fromEntries(chosen.flatMap((pool) => [[pool.baseMint, pool.baseCoinId], [pool.quoteMint, pool.quoteCoinId]]));
  return { rows, valuations: Object.fromEntries(Object.entries(coinIdByMint).map(([mint, coinId]) => [mint, valuationOf(coinId)])) };
}

export async function fixedSource(exposure: Exposure): Promise<SourceResult> {
  const markets = await getFixedYieldMarkets();
  const exposureOf = (quote: string): Exposure => (DOLLAR_QUOTES.has(quote) ? "dollar" : quote === "SOL" ? "sol" : "mixed");
  const rows = markets
    .filter((market) => exposureOf(market.quoteSymbol) === exposure)
    .map(
      (market): Opportunity => ({
        id: `fixed-${market.vault}`,
        kind: "fixed",
        name: `PT-${market.underlyingSymbol}`,
        platform: `Exponent, ${market.platform}`,
        exposure,
        apy: market.fixedApy,
        apyBasis: `Fixed if held to ${formatDate(market.maturity)}`,
        fees: null,
        sizeUsd: market.liquidityUsd,
        heldMint: null,
        underlyingMints: [market.underlyingMint],
        underlyingLabels: [market.underlyingSymbol],
        marketExposed: false,
        address: market.ptMint,
      }),
    );
  return { rows, valuations: Object.fromEntries(rows.flatMap((row) => row.underlyingMints.map((mint) => [mint, valuationFor(exposure)]))) };
}

export async function jlpSource(): Promise<SourceResult> {
  const [pool, mints] = await Promise.all([getJlpPool(), getSolanaMints([JLP_COIN_ID])]);
  const mint = mints[JLP_COIN_ID];
  if (!mint) throw new Error("No Solana mint listed for JLP");
  return {
    rows: [
      {
        id: `perp-${mint}`,
        kind: "perp-lp",
        name: "JLP",
        platform: "Jupiter Perps liquidity",
        exposure: "mixed",
        apy: pool.apy,
        apyBasis: "Fees only, stated by Jupiter; price moves and traders' results come on top",
        fees: null,
        sizeUsd: pool.aumUsd,
        heldMint: mint,
        underlyingMints: pool.assets.map((asset) => asset.mint),
        underlyingLabels: pool.assets.map((asset) => asset.symbol),
        marketExposed: true,
        address: mint,
      },
    ],
    valuations: { [mint]: "market" },
  };
}

/** Hylo's Earn Pool, and Hylo's pause as an incident on every token it issues. */
export async function hyloSource(): Promise<SourceResult> {
  const state = await getHyloState();
  const { earnPool } = state;
  const incidents = state.protocolPaused
    ? Object.fromEntries([state.hyUsdMint, earnPool.shareMint, ...state.pools.map((pool) => pool.xMint)].map((mint) => [mint, "Hylo is paused"]))
    : {};
  return {
    rows: [
      {
        id: `hylo-${earnPool.shareMint}`,
        kind: "stablecoin-pool",
        name: "Hylo Earn Pool",
        platform: "Hylo",
        exposure: "dollar",
        apy: null,
        apyBasis: state.protocolPaused ? "No yield while Hylo is paused" : "Hylo publishes no yield Bagcheck can read",
        fees: null,
        sizeUsd: state.hyUsdPriceUsd === null ? null : earnPool.hyUsd * state.hyUsdPriceUsd,
        heldMint: earnPool.shareMint,
        underlyingMints: [state.hyUsdMint],
        underlyingLabels: ["hyUSD"],
        marketExposed: false,
        address: earnPool.shareMint,
      },
    ],
    valuations: { [earnPool.shareMint]: "usd", [state.hyUsdMint]: "usd" },
    incidents,
  };
}
