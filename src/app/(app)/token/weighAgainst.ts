import "server-only";

import { scoreSafety, type SafetyInputs } from "@/lib/safety";
import { weighTokens, type Point, type WeighedToken } from "@/lib/weigh";
import type { TokenInfo } from "@/server/coingecko/onchainTokens";
import { getSafetyInputs } from "@/server/earn/tokenRisk";
import { findToken } from "./findToken";

/** A token as Weigh up compares it, from its GeckoTerminal info and Solwise's safety inputs. */
function weighed(symbol: string, info: TokenInfo | null, inputs: SafetyInputs): WeighedToken {
  return {
    symbol,
    safetyScore: scoreSafety(inputs, null).score,
    holders: info?.holders ?? null,
    top10Share: info?.holderShares?.top10 ?? null,
    gtScore: info?.gtScore ?? null,
    exitLiquidityUsd: inputs.exitLiquidityUsd,
    canFreeze: inputs.powers?.canFreeze ?? null,
    canMint: inputs.powers?.canMint ?? null,
  };
}

/** The checked token weighed point by point against the token at `other`, or why the other one could not be read. */
export async function weighAgainst(
  own: { symbol: string; info: TokenInfo | null; inputs: Promise<SafetyInputs> },
  other: string,
): Promise<"untracked" | "unavailable" | { otherSymbol: string; points: Point[] }> {
  const [ownInputs, theirs, found] = await Promise.all([own.inputs, getSafetyInputs([other]).then((byMint) => byMint[other]), findToken(other)]);
  if (found.status !== "found") return found.status;
  const otherSymbol = found.info?.symbol ?? found.market!.symbol;
  return { otherSymbol, points: weighTokens(weighed(own.symbol, own.info, ownInputs), weighed(otherSymbol, found.info, theirs)) };
}
