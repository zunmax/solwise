import "server-only";

import { settled } from "@/server/dataFailure";
import { getOnchainTokens, getTokenInfo, type OnchainToken, type TokenInfo } from "@/server/coingecko/onchainTokens";

export type FoundToken = { status: "found"; info: TokenInfo | null; market: OnchainToken | null } | { status: "untracked" | "unavailable" };

/** CoinGecko's two records of a token. "untracked" only when both answered with nothing; a failed read is "unavailable". */
export async function findToken(mint: string): Promise<FoundToken> {
  const [info, market] = await Promise.all([
    settled(getTokenInfo(mint)),
    settled(getOnchainTokens([mint]).then((tokens) => tokens[mint] ?? null)),
  ]);
  const found = { info: info.status === "ok" ? info.value : null, market: market.status === "ok" ? market.value : null };
  if (found.info || found.market) return { status: "found", ...found };
  return { status: info.status === "ok" && market.status === "ok" ? "untracked" : "unavailable" };
}
