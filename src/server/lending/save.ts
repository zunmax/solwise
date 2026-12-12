import "server-only";

import { cacheLife } from "next/cache";
import { aprToApy } from "@/lib/annualYield";
import { readJson } from "@/server/http";
import type { LendingReserve } from "./types";

const API_URL = "https://api.save.finance/v1";
/** Borrowed amounts are scaled by 10^18 on top of the token's decimals. */
const WAD = 1e18;

type MarketConfig = { isPrimary: boolean; reserves: { address: string }[] };
type ReserveState = {
  reserve: {
    address: string;
    liquidity: { mintPubkey: string; mintDecimals: number; availableAmount: string; borrowedAmountWads: string };
    config: { loanToValueRatio: number; protocolTakeRate: number };
  };
  /**
   * Percent APR as text, sometimes with thousands separators ("1,079.52"). Supply = borrow × utilization × (1 − the
   * protocol's cut) holds without compounding, which shows these are APRs. */
  rates: { supplyInterest: string; borrowInterest: string };
};

const parseRate = (text: string) => Number(text.replaceAll(",", ""));

/** Reserve addresses of Save's main market. The other markets are small permissionless pools. */
async function getMainReserveAddresses(): Promise<string[]> {
  "use cache";
  cacheLife("listings");

  const markets = await readJson<MarketConfig[]>("Save", `${API_URL}/markets/configs?scope=all&deployment=production`);
  return markets.filter((market) => market.isPrimary).flatMap((market) => market.reserves.map((reserve) => reserve.address));
}

export async function getSaveReserves(): Promise<LendingReserve[]> {
  "use cache";
  cacheLife("market");

  const addresses = await getMainReserveAddresses();
  const url = new URL(`${API_URL}/reserves`);
  url.searchParams.set("ids", addresses.join(","));
  const { results } = await readJson<{ results: ReserveState[] }>("Save", url);
  return results.flatMap(({ reserve, rates }) => {
    const { liquidity } = reserve;
    const scale = 10 ** liquidity.mintDecimals;
    const borrowed = Number(liquidity.borrowedAmountWads) / WAD / scale;
    const available = Number(liquidity.availableAmount) / scale;
    const supplied = available + borrowed;
    if (supplied <= 0) return [];
    return {
      protocol: "Save",
      market: "Main",
      primaryMarket: true,
      address: reserve.address,
      mint: liquidity.mintPubkey,
      supplyApy: aprToApy(parseRate(rates.supplyInterest)),
      rewardsApy: null,
      supplyApy7d: null,
      borrowApy: aprToApy(parseRate(rates.borrowInterest)),
      utilization: (borrowed / supplied) * 100,
      maxLtv: reserve.config.loanToValueRatio / 100,
      suppliedTokens: supplied,
      availableTokens: available,
      borrowedTokens: borrowed,
      interestCut: reserve.config.protocolTakeRate,
    };
  });
}
