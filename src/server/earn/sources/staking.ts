import "server-only";

import { isReliable, measuredBasis } from "@/lib/annualYield";
import { formatPercent } from "@/lib/format";
import { SOL_MINT } from "@/server/config";
import { orNull } from "@/server/dataFailure";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { getLiquidStakingTokens, getStakingYields, STAKING_WINDOW_DAYS } from "@/server/staking/liquidStaking";
import { getStakePools, type StakePool } from "@/server/staking/stakePools";
import type { Fee, Opportunity, SourceResult } from "../types";

/** A fee below this many percent shows as 0.00%. */
const MIN_SHOWN_FEE = 0.005;
/** A staking token trading this many percent below its stake pool's value is treated like a depeg. */
const MAX_POOL_DISCOUNT = 2;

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

/** A staking token trading below what its stake pool redeems it for, as a percent; null without a pool or prices. A gap
means the market doubts the pool, or that redeeming is blocked or slow. */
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
  /** Without the stake pools, a staking token trading below what it redeems for cannot be flagged, so the reader is told. */
  const unavailable = poolsRead === null ? ["Stake pools"] : [];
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
  return { rows, incidents, unavailable };
}
