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
  { name: "DEX pools", exposures: ["dollar", "sol", "mixed"], load: poolSource },
  { name: "Exponent fixed yield", exposures: ["dollar", "sol", "mixed"], load: fixedSource },
  { name: "Jupiter JLP", exposures: ["mixed"], load: jlpSource },
  { name: "Hylo", exposures: ["dollar", "sol", "btc", "mixed"], load: hyloSource },
];

/**
 * `scoredBy` names the token whose CoinGecko data the score comes from when it is not the one held: a pool is scored
 * by its weaker token. Rows with no traded token are not scored but still carry a cap when what they redeem into is in
 * trouble. */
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

/** Every opportunity with this exposure, scored, highest APY first. A failing source is named in `unavailable`. */
export async function getOpportunities(exposure: Exposure): Promise<FinderResult> {
  const sources = SOURCES.filter((source) => source.exposures.includes(exposure));
  const results = await Promise.all(sources.map((source) => settle(source.name, source.load(exposure))));
  const loaded = results.filter((result): result is SourceResult => !("failed" in result));
  const unavailable = [
    ...results.flatMap((result) => ("failed" in result ? [result.failed] : [])),
    ...loaded.flatMap((result) => result.unavailable ?? []),
  ];
  const valuations = Object.assign({}, ...loaded.map((result) => result.valuations));
  const incidents: Record<string, string> = Object.assign({}, ...loaded.map((result) => result.incidents ?? {}));
  const inputs = await getSafetyInputs(valuations);
  const safetyOf = (mint: string) => scoreSafety(inputs[mint], incidents[mint] ?? null);

  const rows = loaded
    .flatMap((result) => result.rows)
    .filter((row) => row.exposure === exposure)
    .map((row): ScoredOpportunity => {
      if (row.heldMint) return { ...row, safety: safetyOf(row.heldMint), scoredBy: null };
      const underlying = row.underlyingMints.map((mint, index) => ({ label: row.underlyingLabels[index], safety: inputs[mint] ? safetyOf(mint) : null }));
      if (row.kind === "pool") {
        const weakest = underlying
          .filter((entry) => entry.safety?.score != null)
          .sort((a, b) => a.safety!.score! - b.safety!.score!)[0];
        if (weakest?.safety) return { ...row, safety: weakest.safety, scoredBy: weakest.label };
      }
      const capped = underlying.find((entry) => entry.safety?.cap);
      return { ...row, safety: notScored(capped ? `${capped.label}: ${capped.safety!.cap}` : null), scoredBy: null };
    })
    .sort((a, b) => (b.apy ?? -Infinity) - (a.apy ?? -Infinity));
  return { rows, unavailable };
}
