import "server-only";

import { address, getAddressDecoder, getAddressEncoder, getProgramDerivedAddress, type Address } from "@solana/kit";
import type { RawAccount } from "@/server/solanaRpc";

/** Hylo's programs, from its published SDK (github.com/hylo-so/sdk). */
const EXCHANGE = address("HYEXCHtHkBagdStcJCp3xbbb9B7sdMdWXFNj6mdsG4hn");
const EARN_POOL = address("HysTabVUfmQBFcmzu1ctRd1Y1fxd66RBpboy1bmtDSQQ");
const ROUTER = address("hyRouTRDAgn65xyyJ3L5c4k5SFmSdr3NxDV8Euzjy3f");
const ASSOCIATED_TOKEN = address("ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL");

const addressEncoder = getAddressEncoder();
const decodeAddress = getAddressDecoder().decode;

/** An account address used as a seed, as its 32 bytes. Text seeds pass as strings. */
const key = (value: string) => addressEncoder.encode(address(value));

async function pda(program: Address, ...seeds: (string | ReturnType<typeof key>)[]): Promise<string> {
  const [found] = await getProgramDerivedAddress({ programAddress: program, seeds });
  return found;
}

/** The associated token account of `owner` for `mint`, under the token program that owns the mint. */
export const tokenAccountOf = (owner: string, mint: string, tokenProgram: string) =>
  pda(ASSOCIATED_TOKEN, key(owner), key(tokenProgram), key(mint));

/** Accounts that hold Hylo's SOL pool, its hyUSD and xSOL mints, the Earn Pool and the list of other collateral pools. */
export async function getCoreAddresses() {
  const [hylo, hyUsdMint, xSolMint, earnShareMint, poolAuthority, poolConfig, exoRegistry] = await Promise.all([
    pda(EXCHANGE, "hylo"),
    pda(EXCHANGE, "hyUSD"),
    pda(EXCHANGE, "xSOL"),
    pda(EARN_POOL, "staked_hyUSD"),
    pda(EARN_POOL, "pool_auth"),
    pda(EARN_POOL, "pool_config"),
    pda(ROUTER, "exo_registry"),
  ]);
  return { hylo, hyUsdMint, xSolMint, earnShareMint, poolAuthority, poolConfig, exoRegistry };
}

/** A collateral pool other than SOL keeps its state in an ExoPair account and its collateral in a vault. */
export async function getExoAddresses(collateralMint: string) {
  const [pair, vaultAuthority] = await Promise.all([
    pda(EXCHANGE, "exo_pair", key(collateralMint)),
    pda(EXCHANGE, "exo_vault_auth", key(collateralMint)),
  ]);
  return { pair, vaultAuthority };
}

/** Where Hylo keeps its own record of an LST's value in SOL. */
export const getLstHeaderAddress = (lstMint: string) => pda(EXCHANGE, "lst_header", key(lstMint));

/** Little-endian readers over an account's bytes. Offsets count the 8-byte Anchor discriminator. */
export function reader(account: RawAccount) {
  const bytes = Buffer.from(account.data[0], "base64");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u64 = (offset: number) => view.getBigUint64(offset, true);
  return {
    bool: (offset: number) => view.getUint8(offset) === 1,
    u8: (offset: number) => view.getUint8(offset),
    u64: (offset: number) => Number(u64(offset)),
    pubkey: (offset: number): string => decodeAddress(bytes.subarray(offset, offset + 32)),
    /** Hylo's UFixValue64: a u64 of digits and an i8 power of ten, so 9 bytes per number. */
    fixed: (offset: number) => Number(u64(offset)) * 10 ** view.getInt8(offset + 8),
  };
}

/** Field offsets, from the Anchor IDLs in Hylo's SDK v2.0.5. */
export const OFFSETS = {
  hylo: { totalSol: 312, virtualStablecoin: 433, protocolPaused: 478, lstPairPaused: 479, drawdown: 489 },
  exoPair: { virtualStablecoin: 134, paused: 286, drawdown: 296 },
  lstHeader: { stakePool: 72, priceSol: 122 },
  poolConfig: { paused: 52, withdrawalLimit: 53, withdrawnThisEpoch: 62 },
  /** An SPL stake pool, including Sanctum's multi-validator pools. Lamports over pool tokens is SOL per LST, as both use 9 decimals. */
  stakePool: { totalLamports: 258, poolTokenSupply: 266 },
  /** SPL Token accounts and mints, which Token-2022 shares for these fields. */
  mint: { supply: 36, decimals: 44 },
  tokenAccount: { amount: 64 },
  /** The router's list of collateral pools: a u8 count, a bump byte, padding, then 64-byte entries of collateral mint and xASSET mint. */
  exoRegistry: { count: 8, entries: 16, entrySize: 64 },
} as const;
