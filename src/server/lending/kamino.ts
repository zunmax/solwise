import "server-only";

import { cacheLife } from "next/cache";
import { readJson } from "@/server/http";
import type { LendingReserve } from "./types";

const API_URL = "https://api.kamino.finance";

type Market = { name: string; lendingMarket: string; isPrimary: boolean; isCurated: boolean; isVisibleInUi: boolean };
/** Numbers arrive as strings. APYs and utilization are fractions: 0.0292 means 2.92%. */
type ReserveStats = {
  token: string;
  status: "Active" | "Hidden" | "Obsolete";
  rateType: string;
  borrowApy: { current: string };
  supplyApyBreakdown: { lending: string; incentives: string };
  utilization: { current: string };
  maxLTV: string;
  protocolTakeRatePct: number;
  totalSupply: string;
  totalBorrow: string;
};

/** Kamino's own markets shown in its app. Markets run by outside curators are left out. */
async function getMarkets(): Promise<Market[]> {
  "use cache";
  cacheLife("listings");

  const markets = await readJson<Market[]>("Kamino", `${API_URL}/v2/kamino-market`);
  return markets.filter((market) => market.isVisibleInUi && !market.isCurated);
}

/** One request per market keeps each response small; a market's reserves come back keyed by reserve address. */
async function getMarketReserves(market: Market): Promise<LendingReserve[]> {
  const url = new URL(`${API_URL}/reserves/batch/stats`);
  url.searchParams.set("market", market.lendingMarket);
  const stats = await readJson<Record<string, ReserveStats>>("Kamino", url);
  const label = market.isPrimary ? "Main" : market.name.replace(/ Market$/, "");
  return Object.entries(stats)
    .filter(([, reserve]) => reserve.status === "Active" && reserve.rateType === "variable")
    .map(([address, reserve]) => ({
      protocol: "Kamino",
      market: label,
      address,
      mint: reserve.token,
      supplyApy: (Number(reserve.supplyApyBreakdown.lending) + Number(reserve.supplyApyBreakdown.incentives)) * 100,
      borrowApy: Number(reserve.borrowApy.current) * 100,
      utilization: Number(reserve.utilization.current) * 100,
      maxLtv: Number(reserve.maxLTV),
      suppliedTokens: Number(reserve.totalSupply),
      borrowedTokens: Number(reserve.totalBorrow),
      interestCut: reserve.protocolTakeRatePct,
    }));
}

/** Variable-rate reserves of every Kamino market. Fixed-term reserves and hidden or retired ones are left out. */
export async function getKaminoReserves(): Promise<LendingReserve[]> {
  "use cache";
  cacheLife("market");

  const markets = await getMarkets();
  return (await Promise.all(markets.map(getMarketReserves))).flat();
}
