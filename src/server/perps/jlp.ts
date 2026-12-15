import "server-only";

import { cacheLife } from "next/cache";
import { BPS_PER_PERCENT } from "@/lib/units";
import { readJson } from "@/server/http";
import { accountReader, getMultipleAccounts, type RawAccount } from "@/server/solanaRpc";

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

/** `apy` is Jupiter's own published figure, in percent. */
type JlpPool = { aumUsd: number; apy: number; assets: JlpAsset[] };

export async function getJlpPool(): Promise<JlpPool> {
  "use cache";
  cacheLife("market");

  const info = await readJson<JlpInfo>("Jupiter Perps", API_URL);
  return {
    aumUsd: Number(info.aumUsd) / USD_SCALE,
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

/** Jupiter Perps' only Pool account, which holds JLP's fee schedule. */
const POOL_ADDRESS = "5BUwFW4nRbftYTDMbgxykoFWqWHPzahFSNAaaaJtVKsq";

/**
 * JLP's fees in percent: the base fee to mint or burn JLP, the most the weight tax can move it either way, and
 * Jupiter's share of the pool's fees, which the stated APY already leaves out. */
export type JlpFees = { mintBurnFee: number; maxWeightTax: number; protocolShare: number };

/**
 * Reads the Pool account in order, from the Perps IDL: an 8-byte discriminator, the name as a u32 length and bytes,
 * the custodies as a u32 count and 32-byte keys, `aumUsd` u128, `limit` (u128, u128, u64), then `fees`, nine u64s of
 * which `addRemoveLiquidityBps` is the third, `taxBps` the fifth and `protocolShareBps` the ninth. */
export async function getJlpFees(): Promise<JlpFees> {
  "use cache";
  cacheLife("market");

  const [account] = await getMultipleAccounts<RawAccount>([POOL_ADDRESS], "base64");
  if (!account) throw new Error("Jupiter Perps pool account not found");
  const data = accountReader(account);
  let offset = 8;
  offset += 4 + data.u32(offset);
  offset += 4 + 32 * data.u32(offset);
  offset += 16 + 16 + 16 + 8;
  const fee = (index: number) => data.u64(offset + 8 * index) / BPS_PER_PERCENT;
  return { mintBurnFee: fee(2), maxWeightTax: fee(4), protocolShare: fee(8) };
}
