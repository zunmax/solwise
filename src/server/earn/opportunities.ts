import "server-only";

import { scoreSafety, type Safety } from "@/lib/safety";
import { RISK_LEVELS } from "@/lib/yieldFinder";
import { logFailure, rethrowUnlessDataFailure } from "@/server/dataFailure";
import {
  fixedSource,
  hyloSource,
  jlpSource,
  lendingSource,
  poolSource,
  stakingSource,
  vaultSource,
  yieldDollarSource,
  type SourceResult,
} from "./sources";
import { getSafetyInputs } from "./tokenRisk";
import type { Exposure, Opportunity } from "./types";

/** Every source of opportunities, and the exposures it can have. Hylo also loads for its incidents on other exposures. */
const SOURCES: { name: string; exposures: Exposure[]; load: (exposure: Exposure) => Promise<SourceResult> }[] = [
  { name: "Lending markets", exposures: ["dollar", "sol", "btc"], load: lendingSource },
  { name: "Kamino vaults", exposures: ["dollar", "sol", "btc"], load: vaultSource },
  { name: "Liquid staking", exposures: ["sol"], load: stakingSource },
  { name: "Yield-bearing dollars", exposures: ["dollar"], load: yieldDollarSource },
  { name: "DEX pools", exposures: ["dollar", "sol", "btc", "mixed"], load: poolSource },
  { name: "Exponent fixed yield", exposures: ["dollar", "sol", "btc", "mixed"], load: fixedSource },
  { name: "Jupiter JLP", exposures: ["mixed"], load: jlpSource },
  { name: "Hylo", exposures: ["dollar", "sol", "btc", "mixed"], load: hyloSource },
];

/**
 * A position holding a token takes that token's score, capped by a pause or depeg of what it redeems into. One with no
 * token of its own (a lending deposit, vault share, PT or pool share) takes the score of the weakest token it redeems
 * into, and `scoredBy` names that token: it is that token's safety, not the platform's. */
export type ScoredOpportunity = Opportunity & { safety: Safety; scoredBy: string | null };
export type FinderResult = { rows: ScoredOpportunity[]; unavailable: string[] };

async function settle(name: string, load: Promise<SourceResult>): Promise<SourceResult | { failed: string }> {
  try {
    return await load;
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return { failed: name };
  }
}

const notScored = (cap: string | null): Safety => ({ score: null, band: { label: "Not scored", tone: "neutral" }, parts: [], cap });

/** The opportunities with one exposure before scoring, the incidents that cap scores, and the sources that failed. */
export type SourcedOpportunities = { rows: Opportunity[]; incidents: Record<string, string>; unavailable: string[] };

/** Step one: every source's rates for this exposure. A failing source is named in `unavailable`. */
export async function loadOpportunities(exposure: Exposure): Promise<SourcedOpportunities> {
  const sources = SOURCES.filter((source) => source.exposures.includes(exposure));
  const results = await Promise.all(sources.map((source) => settle(source.name, source.load(exposure))));
  const loaded = results.filter((result): result is SourceResult => !("failed" in result));
  return {
    rows: loaded.flatMap((result) => result.rows).filter((row) => row.exposure === exposure),
    incidents: Object.assign({}, ...loaded.map((result) => result.incidents ?? {})),
    unavailable: [
      ...results.flatMap((result) => ("failed" in result ? [result.failed] : [])),
      ...loaded.flatMap((result) => result.unavailable ?? []),
    ],
  };
}

/** Every opportunity with this exposure, scored, highest yield first. */
export async function getOpportunities(exposure: Exposure): Promise<FinderResult> {
  return scoreOpportunities(await loadOpportunities(exposure));
}

/** The yield options are ranked by: the 7-day average where the platform publishes one, so a brief spike does not lead. */
export const rankingYield = (row: Opportunity) => row.apy7d ?? row.apy;

/** Options with less in them are too thin for a headline figure; the yield finder's table still lists them. */
const HEADLINE_SIZE_USD = 1_000_000;
const SAFE_LEVEL = RISK_LEVELS.find((level) => level.id === "safe")!;

/** The highest yield among rows with a safety score, no warning and $1M or more in them. Rows come highest yield first. */
export const highestYield = (rows: ScoredOpportunity[]) =>
  rows.find((row) => rankingYield(row) !== null && row.safety.score !== null && !row.safety.cap && (row.sizeUsd ?? 0) >= HEADLINE_SIZE_USD);

/** The row with the highest safety score among those that pass the Safe level, the higher yield winning a tie. */
export const safestOption = (rows: ScoredOpportunity[]) =>
  rows.filter(SAFE_LEVEL.includes).sort((a, b) => b.safety.score! - a.safety.score! || (rankingYield(b) ?? 0) - (rankingYield(a) ?? 0))[0];

/**
 * Step two: scores each opportunity from CoinGecko data on the token it holds or redeems into, and reads how much of a
 * held token its DEX pools can absorb. */
export async function scoreOpportunities({ rows: chosen, incidents, unavailable }: SourcedOpportunities): Promise<FinderResult> {
  const inputs = await getSafetyInputs(chosen.flatMap((row) => [...(row.heldMint ? [row.heldMint] : []), ...row.underlyingMints]));
  const safetyOf = (mint: string) => scoreSafety(inputs[mint], incidents[mint] ?? null);

  const rows = chosen
    .map((row): ScoredOpportunity => {
      const underlying = row.underlyingMints.map((mint, index) => ({ label: row.underlyingLabels[index], safety: safetyOf(mint) }));
      if (row.heldMint) {
        const exit = row.exit.kind === "sell" ? { kind: "sell" as const, liquidityUsd: inputs[row.heldMint].exitLiquidityUsd } : row.exit;
        /** A held token keeps its own score; what it redeems into passes on only a pause or depeg, such as hyUSD under its Earn Pool share. */
        const capped = underlying.find((entry) => entry.safety.cap);
        const incident = incidents[row.heldMint] ?? (capped ? `${capped.label}: ${capped.safety.cap}` : null);
        return { ...row, exit, safety: scoreSafety(inputs[row.heldMint], incident), scoredBy: null };
      }
      const cappedUnscored = underlying.find((entry) => entry.safety.score === null && entry.safety.cap);
      if (cappedUnscored) return { ...row, safety: notScored(`${cappedUnscored.label}: ${cappedUnscored.safety.cap}`), scoredBy: null };
      const weakest = underlying.filter((entry) => entry.safety.score !== null).sort((a, b) => a.safety.score! - b.safety.score!)[0];
      return weakest ? { ...row, safety: weakest.safety, scoredBy: weakest.label } : { ...row, safety: notScored(null), scoredBy: null };
    })
    .sort((a, b) => (rankingYield(b) ?? -Infinity) - (rankingYield(a) ?? -Infinity));
  return { rows, unavailable };
}
