import "server-only";

import { rankingYield, SAFE_LEVEL } from "@/lib/yieldFinder";
import type { Holding } from "@/server/holdings";
import { getTokenFamilies } from "./families";
import { getOpportunities, type ScoredOpportunity } from "./opportunities";
import type { Exposure } from "./types";

/** Smaller balances would earn cents a year, which is not worth a suggestion. */
const MIN_IDLE_USD = 10;

/** A holding that earns nothing as held, and the yield finder's best Safe option with the same exposure. `option` is
null when no option with that exposure passes the Safe rule. `yearlyUsd` is what the option would pay on it a year. */
/** `partlyRead` is true when a source of options for this exposure could not be read, so no option may mean unread. */
export type IdleSuggestion = { holding: Holding; exposure: Exposure; option: ScoredOpportunity | null; partlyRead: boolean; yearlyUsd: number | null };

/** Stablecoins, SOL and BTC held as they are, largest first, each with where it could earn at the Safe level. */
export async function getIdleSuggestions(holdings: Holding[]): Promise<IdleSuggestion[]> {
  /** Lookalikes are unlisted by definition, so requiring a coin id leaves them out. */
  const listed = holdings.filter((holding) => holding.coinId && (holding.valueUsd ?? 0) >= MIN_IDLE_USD);
  const familyOf = await getTokenFamilies(listed.map((holding) => holding.coinId!));
  const idle = listed.flatMap((holding) => {
    const family = familyOf(holding.coinId!);
    return family && !family.earnsYield ? [{ holding, exposure: family.exposure }] : [];
  });
  const exposures = [...new Set(idle.map((entry) => entry.exposure))];
  const results = await Promise.all(exposures.map(getOpportunities));
  const bestSafe = Object.fromEntries(
    exposures.map((exposure, index) => [exposure, results[index].rows.find((row) => SAFE_LEVEL.includes(row) && rankingYield(row) !== null) ?? null]),
  );
  const partlyRead = new Set(exposures.filter((_, index) => results[index].unavailable.length > 0));
  return idle
    .map(({ holding, exposure }) => {
      const option = bestSafe[exposure];
      const yieldPercent = option ? rankingYield(option) : null;
      return {
        holding,
        exposure,
        option,
        partlyRead: partlyRead.has(exposure),
        yearlyUsd: yieldPercent === null ? null : (holding.valueUsd! * yieldPercent) / 100,
      };
    })
    .sort((a, b) => b.holding.valueUsd! - a.holding.valueUsd!);
}
