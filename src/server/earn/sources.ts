import "server-only";

import { isReliable, isSteady, type FittedYield } from "@/lib/annualYield";
import { formatDate, formatPercent } from "@/lib/format";
import { expectedYearlyLoss } from "@/lib/impermanentLoss";
import { LENDING_ASSETS } from "@/lib/lendingAssets";
import { SOL_MINT } from "@/server/config";
import { orNull, settled } from "@/server/dataFailure";
import { getSolanaMints } from "@/server/coingecko/listings";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { DOLLAR_QUOTES, getFixedYieldMarkets, type FixedYieldMarket } from "@/server/fixedYield/exponent";
import { getHyloState } from "@/server/hylo/state";
import { getAssetVaults } from "@/server/lending/kaminoVaults";
import { getAssetRates } from "@/server/lending/rates";
import { getPoolFees } from "@/server/lp/poolFees";
import { getDailyCandles } from "@/server/lp/pools";
import { getAverageVolumes, getTopPools, rankPools, VOLUME_DAYS } from "@/server/lp/poolYields";
import { getJlpFees, getJlpPool, type JlpFees } from "@/server/perps/jlp";
import { getLiquidStakingTokens, getStakingYields, STAKING_WINDOW_DAYS } from "@/server/staking/liquidStaking";
import { getStakePools, type StakePool } from "@/server/staking/stakePools";
import { DOLLAR_WINDOW_DAYS, getDollarYields, getYieldDollars } from "@/server/staking/yieldDollars";
import { getTokenFamilies } from "./families";
import type { Exposure, Fee, Opportunity } from "./types";

const JLP_COIN_ID = "jupiter-perpetuals-liquidity-provider-token";
/** A yield below this rounds to 0.00%, so the market is not worth listing as a way to earn. Staking a lent token earns counts. */
const MIN_LISTED_APY = 0.005;
/** A fee below this many percent shows as 0.00%. */
const MIN_SHOWN_FEE = 0.005;
/** Daily closes behind a pool's expected loss to price moves. */
const LOSS_WINDOW_DAYS = 30;
/** A staking token trading this many percent below its stake pool's value is treated like a depeg. */
const MAX_POOL_DISCOUNT = 2;

/**
 * What one source adds: its opportunities, and mints in trouble (a paused protocol) with the reason. `unavailable`
 * names platforms whose data failed inside the source. */
export type SourceResult = { rows: Opportunity[]; incidents?: Record<string, string>; unavailable?: string[] };

/**
 * Why a measured yield is missing: too little history, a price too noisy to read, or one that does not rise because
 * yield is paid as extra tokens. Bases stay short, because the finder shows each on one line. */
function measuredBasis(measured: FittedYield | null, basis: string): string {
  if (isReliable(measured)) return basis;
  if (!measured) return "Too little price history";
  return isSteady(measured) ? "Paid as extra tokens" : "Price too noisy to read";
}

/**
 * Measured staking yield by mint for SOL lending, where a staking token keeps earning while lent out. Platforms quote
 * the lending rate alone, so without it a JitoSOL deposit would rank far below plain SOL. */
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
    ),
  );
  return { rows };
}

/** A token's size on Solana: the supply of its Solana mint at its price, not its market cap across every chain. */
async function getSolanaValues(mints: string[]): Promise<(mint: string) => number | null> {
  const onchain = await getOnchainTokens(mints);
  return (mint) => onchain[mint]?.solanaValueUsd ?? null;
}

/** Fees a stake pool charges, from its account; ones that round to 0.00% are left out, so an empty list means none. */
function stakePoolFees(pool: StakePool): Fee[] {
  const fees: Fee[] = [
    { label: "Stake pool's cut of rewards", percent: pool.rewardsFee, applies: "yield" },
    { label: "Deposit SOL", percent: pool.solDepositFee, applies: "deposit" },
    { label: "Redeem for SOL", percent: pool.solWithdrawalFee, applies: "withdraw" },
    { label: "Redeem as a stake account", percent: pool.stakeWithdrawalFee, applies: "withdraw" },
  ];
  return fees.filter((fee) => fee.percent >= MIN_SHOWN_FEE);
}

/**
 * A staking token trading below what its stake pool redeems it for, as a percent; null without a pool or prices. A gap
 * means the market doubts the pool, or that redeeming is blocked or slow. */
function discountToPool(pool: StakePool | undefined, tokenUsd: number | null, solUsd: number | null): number | null {
  if (!pool || !pool.solPerToken || tokenUsd === null || solUsd === null) return null;
  return (1 - tokenUsd / (solUsd * pool.solPerToken)) * 100;
}

export async function stakingSource(): Promise<SourceResult> {
  const tokens = await getLiquidStakingTokens();
  const mints = tokens.map((token) => token.mint);
  /** Stake pools only add fees and the discount check, so their failure leaves those unread instead of hiding every row. */
  const [yields, onchain, poolsRead] = await Promise.all([getStakingYields(tokens), getOnchainTokens([...mints, SOL_MINT]), orNull(getStakePools(mints))]);
  const pools = poolsRead ?? {};
  const solUsd = onchain[SOL_MINT]?.priceUsd ?? null;
  const incidents: Record<string, string> = {};
  for (const mint of mints) {
    const discount = discountToPool(pools[mint], onchain[mint]?.priceUsd ?? null, solUsd);
    if (discount !== null && discount > MAX_POOL_DISCOUNT) incidents[mint] = `Trades ${formatPercent(discount)} below what its stake pool redeems it for`;
  }
  const rows = tokens.map((token): Opportunity => {
    const measured = yields[token.mint] ?? null;
    return {
      id: `stake-${token.mint}`,
      kind: "staking",
      name: token.name,
      platform: "Liquid staking",
      exposure: "sol",
      apy: isReliable(measured) ? measured.apy : null,
      rewardsApy: null,
      apy7d: null,
      apyBasis: measuredBasis(measured, `${STAKING_WINDOW_DAYS}-day yield, in SOL`),
      apyUncertainty: isReliable(measured) ? measured.uncertainty : undefined,
      fees: pools[token.mint] ? stakePoolFees(pools[token.mint]) : null,
      sizeUsd: onchain[token.mint]?.solanaValueUsd ?? null,
      exit: { kind: "sell", liquidityUsd: null },
      heldMint: token.mint,
      underlyingMints: [],
      underlyingLabels: [],
      marketExposed: false,
      address: token.mint,
    };
  });
  return { rows, incidents };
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

/** A pool has an exposure other than mixed when both its tokens are in the same family. */
export async function poolSource(exposure: Exposure): Promise<SourceResult> {
  const pools = await getTopPools();
  const familyOf = await getTokenFamilies(pools.flatMap((pool) => [pool.baseCoinId, pool.quoteCoinId]));
  const classify = (base: string, quote: string): Exposure => {
    const family = familyOf(base)?.exposure;
    return family !== undefined && family === familyOf(quote)?.exposure ? family : "mixed";
  };
  const chosen = pools.filter((pool) => classify(pool.baseCoinId, pool.quoteCoinId) === exposure);
  const [fees, volumes] = await Promise.all([getPoolFees(chosen.map((pool) => pool.address)), getAverageVolumes(chosen)]);
  const ranked = rankPools(chosen, fees, volumes);
  /** Only pools whose two tokens move apart lose to price moves; the price of one in the other comes from the pool's own candles. */
  const losses =
    exposure === "mixed"
      ? await Promise.all(
          ranked.map(async (pool) => {
            const candles = await orNull(getDailyCandles(pool.address, "token", "base", LOSS_WINDOW_DAYS));
            return candles ? expectedYearlyLoss(candles.map((candle) => candle.close)) : null;
          }),
        )
      : ranked.map(() => null);
  const rows = ranked.map(
    (pool, index): Opportunity => ({
      id: `pool-${pool.address}`,
      kind: "pool",
      name: pool.name,
      platform: pool.fee.kind,
      exposure,
      apy: pool.feeApr,
      rewardsApy: null,
      apy7d: null,
      apyBasis: `Fees over ${VOLUME_DAYS} days${pool.fee.feeIsMinimum ? ", at least" : ""}`,
      fees: [
        { label: "Swap fee", percent: pool.fee.feeRate * 100, applies: "swap" },
        { label: "Protocol share of fees", percent: (1 - pool.fee.lpShare) * 100, applies: "yield" },
      ],
      sizeUsd: pool.reserveUsd,
      exit: { kind: "pool" },
      heldMint: null,
      underlyingMints: [pool.baseMint, pool.quoteMint],
      /** CoinGecko names a pool "BASE / QUOTE", sometimes followed by its fee tier. */
      underlyingLabels: pool.name.split(" / ").map((part) => part.split(" ")[0]),
      priceMoveLoss: losses[index] ?? undefined,
      marketExposed: exposure === "mixed",
      address: pool.address,
    }),
  );
  return { rows };
}

/** A market's exposure is that of the token it is quoted in. */
export async function fixedSource(exposure: Exposure): Promise<SourceResult> {
  const markets = await getFixedYieldMarkets();
  const quotes = await getOnchainTokens(markets.map((market) => market.quoteMint));
  const familyOf = await getTokenFamilies(markets.flatMap((market) => quotes[market.quoteMint]?.coinId ?? []));
  const exposureOf = (market: FixedYieldMarket): Exposure => {
    if (DOLLAR_QUOTES.has(market.quoteSymbol)) return "dollar";
    if (market.quoteSymbol === "SOL") return "sol";
    const coinId = quotes[market.quoteMint]?.coinId;
    return (coinId && familyOf(coinId)?.exposure) || "mixed";
  };
  const rows = markets
    .filter((market) => exposureOf(market) === exposure)
    .map(
      (market): Opportunity => ({
        id: `fixed-${market.vault}`,
        kind: "fixed",
        name: `PT-${market.underlyingSymbol}`,
        platform: `Exponent, ${market.platform}`,
        exposure,
        apy: market.fixedApy,
        rewardsApy: null,
        apy7d: null,
        apyBasis: `Fixed to ${formatDate(market.maturity)}`,
        fees: null,
        sizeUsd: market.liquidityUsd,
        /** Before maturity, a PT is sold back into its Exponent market at the going price. */
        exit: { kind: "sell", liquidityUsd: market.liquidityUsd },
        heldMint: null,
        underlyingMints: [market.underlyingMint],
        underlyingLabels: [market.underlyingSymbol],
        marketExposed: false,
        address: market.ptMint,
      }),
    );
  return { rows };
}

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

/**
 * Hylo's Earn Pool, and Hylo's pause as an incident on the tokens it mints: hyUSD, the Earn Pool share and the
 * xASSETs. hyloSOL is left out, because its own stake pool backs it, not Hylo's exchange. */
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
        rewardsApy: null,
        apy7d: null,
        apyBasis: state.protocolPaused ? "Paused: no yield" : "No yield published",
        fees: null,
        sizeUsd: state.hyUsdPriceUsd === null ? null : earnPool.hyUsd * state.hyUsdPriceUsd,
        exit: { kind: "sell", liquidityUsd: null },
        heldMint: earnPool.shareMint,
        underlyingMints: [state.hyUsdMint],
        underlyingLabels: ["hyUSD"],
        marketExposed: false,
        address: earnPool.shareMint,
      },
    ],
    incidents,
  };
}
