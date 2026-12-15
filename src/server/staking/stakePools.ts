import "server-only";

import { cacheLife } from "next/cache";
import { accountReader, getMultipleAccounts, getProgramAccountSlices, type RawAccount } from "@/server/solanaRpc";

/**
 * The SPL stake pool program and Sanctum's single- and multi-validator forks of it, which all share one account layout.
 * Marinade's mSOL and Sanctum Infinity use other programs. */
const STAKE_POOL_PROGRAMS = [
  "SPoo1Ku8WFXoNDMHPsrGSTSG1Y47rzgn41SLUNakuHy",
  "SP12tWFxD9oJsVWNavTTBZvMbA6gkAmxtVgxdqvyvhY",
  "SPMBzsVUuoHA4Jm6KunbsotaahvVikZs1JyTW6iJvbn",
];
/** Byte 0 of a stake pool account is its type; 1 marks the pool itself. "2" is that byte in base58. */
const STAKE_POOL_TYPE = { offset: 0, bytes: "2" };
const POOL_MINT_OFFSET = 162;
/** `total_lamports` and `pool_token_supply`, then the fields read in order after them. */
const TOTAL_LAMPORTS_OFFSET = 258;
/** The epoch and lockup fields between the token supply and the first fee, which are not read. */
const LOCKUP_END_OFFSET = 330;

/**
 * What a liquid staking token's stake pool says about it. Fees are percent: the pool's cut of staking rewards, and what
 * it charges to deposit SOL or to redeem the token for SOL or a stake account. */
export type StakePool = {
  solPerToken: number;
  rewardsFee: number;
  solDepositFee: number;
  solWithdrawalFee: number;
  stakeWithdrawalFee: number;
};

/** Stake pool addresses by the token they issue. Listing only the mint field keeps the roughly 1,900 pools to about 500 KB. */
async function getPoolAddressesByMint(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("listings");

  const listings = await Promise.all(
    STAKE_POOL_PROGRAMS.map((program) => getProgramAccountSlices(program, [STAKE_POOL_TYPE], { offset: POOL_MINT_OFFSET, length: 32 })),
  );
  return Object.fromEntries(
    listings.flat().map(({ pubkey, account }) => [accountReader(account).pubkey(0), pubkey]),
  );
}

/** SOL per token from a stake pool account, or null with no tokens issued. Pool tokens and SOL both have 9 decimals. */
export function solPerTokenOf(account: RawAccount): number | null {
  const data = accountReader(account);
  const supply = data.u64(TOTAL_LAMPORTS_OFFSET + 8);
  return supply ? data.u64(TOTAL_LAMPORTS_OFFSET) / supply : null;
}

/**
 * Reads the pool's fields in order, since optional fields make later offsets vary. Layout from the SPL stake pool
 * program's `StakePool` state: a `Fee` is a u64 denominator then a u64 numerator, a `FutureEpoch<Fee>` and an
 * `Option<Pubkey>` start with a one-byte tag. */
function decodePool(account: RawAccount): StakePool {
  const data = accountReader(account);
  let offset = LOCKUP_END_OFFSET;
  const fee = () => {
    const denominator = data.u64(offset);
    const numerator = data.u64(offset + 8);
    offset += 16;
    return denominator ? (numerator / denominator) * 100 : 0;
  };
  const skipFutureFee = () => {
    offset += data.u8(offset) ? 17 : 1;
  };
  const skipOptionalKey = () => {
    offset += data.u8(offset) ? 33 : 1;
  };

  const rewardsFee = fee();
  skipFutureFee();
  skipOptionalKey();
  skipOptionalKey();
  fee();
  const stakeWithdrawalFee = fee();
  skipFutureFee();
  offset += 1;
  skipOptionalKey();
  const solDepositFee = fee();
  offset += 1;
  skipOptionalKey();
  const solWithdrawalFee = fee();
  return { solPerToken: solPerTokenOf(account) ?? 0, rewardsFee, solDepositFee, solWithdrawalFee, stakeWithdrawalFee };
}

/** Stake pools by the mint of the token they issue. Tokens from other programs, such as Marinade's mSOL, are absent. */
export async function getStakePools(mints: string[]): Promise<Record<string, StakePool>> {
  return readStakePools([...new Set(mints)].sort());
}

/** Cached by its argument, so callers pass the mints sorted and unique: the same set in another order reuses the entry. */
async function readStakePools(unique: string[]): Promise<Record<string, StakePool>> {
  "use cache";
  cacheLife("market");

  const byMint = await getPoolAddressesByMint();
  const found = unique.filter((mint) => byMint[mint]);
  const accounts = await getMultipleAccounts<RawAccount>(
    found.map((mint) => byMint[mint]),
    "base64",
  );
  return Object.fromEntries(
    found.flatMap((mint, index) => {
      const account = accounts[index];
      return account ? [[mint, decodePool(account)]] : [];
    }),
  );
}
