import "server-only";

import { getHyloState } from "@/server/hylo/state";
import type { SourceResult } from "../types";

/** Hylo's Earn Pool, and Hylo's pause as an incident on the tokens it mints: hyUSD, the Earn Pool share and the
xASSETs. hyloSOL is left out, because its own stake pool backs it, not Hylo's exchange. */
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
