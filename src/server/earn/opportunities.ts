import "server-only";

import { scoreSafety, type Safety } from "@/lib/safety";
import { logFailure, rethrowUnlessDataFailure } from "@/server/apiResponse";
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
 * A position takes the score of the weakest of the token it holds and the tokens it redeems into. When that is one it
 * redeems into, `scoredBy` names it: it is that token's safety, not the platform's. */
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

/**
 * Step two: scores each opportunity from CoinGecko data on the token it holds or redeems into, and reads how much of a
 * held token its DEX pools can absorb. */
export async function scoreOpportunities({ rows: chosen, incidents, unavailable }: SourcedOpportunities): Promise<FinderResult> {
  const inputs = await getSafetyInputs(chosen.flatMap((row) => [...(row.heldMint ? [row.heldMint] : []), ...row.underlyingMints]));
  const safetyOf = (mint: string) => scoreSafety(inputs[mint], incidents[mint] ?? null);

  const rows = chosen
    .map((row): ScoredOpportunity => {
      const exit =
        row.heldMint && row.exit.kind === "sell" ? { kind: "sell" as const, liquidityUsd: inputs[row.heldMint].exitLiquidityUsd } : row.exit;
      /** The held token comes first, so it decides a tie; a depeg of what it redeems into, such as hyUSD under its Earn Pool share, still shows. */
      const candidates = [
        ...(row.heldMint ? [{ label: null, safety: safetyOf(row.heldMint) }] : []),
        ...row.underlyingMints.map((mint, index) => ({ label: row.underlyingLabels[index], safety: safetyOf(mint) })),
      ];
      const cappedUnscored = candidates.find((entry) => entry.safety.score === null && entry.safety.cap);
      if (cappedUnscored) {
        const cap = cappedUnscored.label ? `${cappedUnscored.label}: ${cappedUnscored.safety.cap}` : cappedUnscored.safety.cap;
        return { ...row, exit, safety: notScored(cap), scoredBy: null };
      }
      const weakest = candidates.filter((entry) => entry.safety.score !== null).sort((a, b) => a.safety.score! - b.safety.score!)[0];
      return weakest ? { ...row, exit, safety: weakest.safety, scoredBy: weakest.label } : { ...row, exit, safety: notScored(null), scoredBy: null };
    })
    .sort((a, b) => (rankingYield(b) ?? -Infinity) - (rankingYield(a) ?? -Infinity));
  return { rows, unavailable };
}
