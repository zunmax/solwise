import "server-only";

import { formatDate } from "@/lib/format";
import { getOnchainTokens } from "@/server/coingecko/onchainTokens";
import { DOLLAR_QUOTES, getFixedYieldMarkets, type FixedYieldMarket } from "@/server/fixedYield/exponent";
import { getTokenFamilies } from "../families";
import type { Exposure, Opportunity, SourceResult } from "../types";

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
