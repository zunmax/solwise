import "server-only";

import { cacheLife } from "next/cache";
import { readJson } from "@/server/http";

const API_URL = "https://perps-api.jup.ag/v1/jlp-info";
/** Dollar amounts are integers in millionths of a dollar. */
const USD_SCALE = 1e6;

type Custody = {
  symbol: string;
  mint: string;
  aumUsd: string;
  currentWeightagePct: string;
  targetWeightagePct: string;
  utilizationPct: string;
  globalShortSizes: string;
  shortPnlDelta: string;
  shortTradersHasProfit: boolean;
};
type JlpInfo = {
  aumUsd: string;
  aumLimitUsd: string;
  jlpAprPct: string;
  jlpApyPct: string;
  custodies: Custody[];
};

/** One asset in the JLP basket. Short traders' profit is paid by JLP holders, and their loss is JLP holders' gain. */
export type JlpAsset = {
  symbol: string;
  mint: string;
  valueUsd: number;
  /** Percent of the pool now and the share Jupiter aims for. */
  weight: number;
  targetWeight: number;
  /** Percent of this asset lent to traders' positions. */
  utilization: number;
  shortsOpenUsd: number;
  /** Positive when short traders are in profit, which JLP holders owe. */
  shortTradersPnlUsd: number;
};

/** `apy` and `apr` are Jupiter's own published figures, in percent. */
export type JlpPool = { aumUsd: number; aumLimitUsd: number; apr: number; apy: number; assets: JlpAsset[] };

export async function getJlpPool(): Promise<JlpPool> {
  "use cache";
  cacheLife("market");

  const info = await readJson<JlpInfo>("Jupiter Perps", API_URL);
  return {
    aumUsd: Number(info.aumUsd) / USD_SCALE,
    aumLimitUsd: Number(info.aumLimitUsd) / USD_SCALE,
    apr: Number(info.jlpAprPct),
    apy: Number(info.jlpApyPct),
    assets: info.custodies.map((custody) => ({
      symbol: custody.symbol,
      mint: custody.mint,
      valueUsd: Number(custody.aumUsd) / USD_SCALE,
      weight: Number(custody.currentWeightagePct),
      targetWeight: Number(custody.targetWeightagePct),
      utilization: Number(custody.utilizationPct),
      shortsOpenUsd: Number(custody.globalShortSizes) / USD_SCALE,
      shortTradersPnlUsd: ((custody.shortTradersHasProfit ? 1 : -1) * Number(custody.shortPnlDelta)) / USD_SCALE,
    })),
  };
}
