import "server-only";

import { getAddressDecoder } from "@solana/kit";
import { cacheLife } from "next/cache";
import { getMultipleAccounts, type RawAccount } from "@/server/solanaRpc";

/** How a pool prices liquidity: spread over every price, or placed in ranges or bins. */
export type PoolShape = "constant-product" | "concentrated";

export type PoolFee = {
  kind: string;
  shape: PoolShape;
  /** Fraction of each swap charged as a fee, such as 0.0004 for 0.04%. */
  feeRate: number;
  /** Fraction of that fee kept by liquidity providers after the protocol's cut. */
  lpShare: number;
  /** Set where a variable fee comes on top in volatile markets, so `feeRate` is the least the pool charges. */
  feeIsMinimum?: true;
};

/** Owner programs, from the DEXes' published program ids. CoinGecko's dex ids do not tell these apart. */
const PROGRAMS = {
  orcaWhirlpool: "whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc",
  orcaLegacy: "9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP",
  raydiumClmm: "CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK",
  raydiumCpmm: "CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C",
  raydiumAmmV4: "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8",
  meteoraDlmm: "LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo",
  meteoraDammV1: "Eo7WjKq67rjJQSZxS6z3YkapzY3eMj6Xy8X5EQVn5UaB",
  meteoraDammV2: "cpamdpZCGKUy5JxQXB4dcpGPiikHawvSWAd6mEn1sGG",
} as const;

const addressDecoder = getAddressDecoder();

/** Little-endian readers over an account's data. Offsets include the 8-byte Anchor discriminator where the program has one. */
function reader(account: RawAccount) {
  const bytes = Buffer.from(account.data[0], "base64");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    u8: (offset: number) => view.getUint8(offset),
    u16: (offset: number) => view.getUint16(offset, true),
    u32: (offset: number) => view.getUint32(offset, true),
    u64: (offset: number) => Number(view.getBigUint64(offset, true)),
    pubkey: (offset: number): string => addressDecoder.decode(bytes.subarray(offset, offset + 32)),
  };
}

/** Pools whose fee is read from a separate config account, with the offset of that account's address in the pool. */
const CONFIG_OFFSET: Record<string, number> = { [PROGRAMS.raydiumClmm]: 9, [PROGRAMS.raydiumCpmm]: 8 };

function decodeFee(pool: RawAccount, config: RawAccount | null): PoolFee | null {
  const data = reader(pool);
  switch (pool.owner) {
    case PROGRAMS.orcaWhirlpool:
      return { kind: "Orca Whirlpool", shape: "concentrated", feeRate: data.u16(45) / 1e6, lpShare: 1 - data.u16(47) / 1e4 };
    case PROGRAMS.orcaLegacy: {
      const trade = data.u64(227) / data.u64(235);
      const owner = data.u64(243) / data.u64(251);
      return { kind: "Orca legacy", shape: "constant-product", feeRate: trade + owner, lpShare: trade / (trade + owner) };
    }
    case PROGRAMS.raydiumClmm: {
      if (!config) return null;
      const settings = reader(config);
      const cut = (settings.u32(43) + settings.u32(53)) / 1e6;
      return { kind: "Raydium CLMM", shape: "concentrated", feeRate: settings.u32(47) / 1e6, lpShare: 1 - cut };
    }
    case PROGRAMS.raydiumCpmm: {
      if (!config) return null;
      const settings = reader(config);
      const cut = (settings.u64(20) + settings.u64(28)) / 1e6;
      return { kind: "Raydium CPMM", shape: "constant-product", feeRate: settings.u64(12) / 1e6, lpShare: 1 - cut };
    }
    case PROGRAMS.raydiumAmmV4:
      return {
        kind: "Raydium AMM v4",
        shape: "constant-product",
        feeRate: data.u64(176) / data.u64(184),
        lpShare: 1 - data.u64(160) / data.u64(168),
      };
    case PROGRAMS.meteoraDlmm: {
      /** Base fee only; the variable fee rises with volatility. */
      const baseFee = (data.u16(8) * data.u16(80) * 10 * 10 ** data.u8(34)) / 1e9;
      return { kind: "Meteora DLMM", shape: "concentrated", feeRate: baseFee, lpShare: 1 - data.u16(32) / 1e4, feeIsMinimum: true };
    }
    case PROGRAMS.meteoraDammV1:
      return {
        kind: "Meteora DAMM v1",
        shape: "constant-product",
        feeRate: data.u64(330) / data.u64(338),
        lpShare: 1 - data.u64(346) / data.u64(354),
      };
    case PROGRAMS.meteoraDammV2:
      /** A fee scheduler lowers the fee over time from launch, so its stored cliff fee is not the fee charged now. */
      if (data.u16(22) > 0) return null;
      return { kind: "Meteora DAMM v2", shape: "constant-product", feeRate: data.u64(8) / 1e9, lpShare: 1 - data.u8(48) / 100 };
    default:
      return null;
  }
}

/** Fee settings read from each pool account. CoinGecko's `pool_fee_percentage` is null for most Solana pools. Unknown pool types are absent. */
export async function getPoolFees(poolAddresses: string[]): Promise<Record<string, PoolFee>> {
  "use cache";
  cacheLife("history");

  const pools = await getMultipleAccounts<RawAccount>(poolAddresses, "base64");
  const configAddresses = pools.map((pool) => (pool && pool.owner in CONFIG_OFFSET ? reader(pool).pubkey(CONFIG_OFFSET[pool.owner]) : null));
  const wanted = [...new Set(configAddresses.filter((address): address is string => address !== null))];
  const configs = wanted.length ? await getMultipleAccounts<RawAccount>(wanted, "base64") : [];
  const configByAddress = Object.fromEntries(wanted.map((address, index) => [address, configs[index]]));

  const fees: Record<string, PoolFee> = {};
  pools.forEach((pool, index) => {
    if (!pool) return;
    const configAddress = configAddresses[index];
    const fee = decodeFee(pool, configAddress ? (configByAddress[configAddress] ?? null) : null);
    if (fee && fee.feeRate > 0 && fee.feeRate < 0.1) fees[poolAddresses[index]] = fee;
  });
  return fees;
}
