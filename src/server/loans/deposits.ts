import "server-only";

import { settled } from "@/server/dataFailure";
import { getJupiterDepositsUsd } from "./jupiterLend";
import { getKaminoDeposits } from "./kamino";
import { LENDERS, type Lender } from "./types";

/** What a wallet has with the lenders, deposits less debt, in dollars; `unread` names lenders that could not be read. */
export type LenderDeposits = { valueUsd: number; unread: Lender[] };

/**
 * Money a wallet has put into Kamino (lending accounts and Earn vaults) and Jupiter Lend's borrow vaults, less what it
 * borrowed there. A Kamino vault whose share token is in `pricedMints` is already counted among the wallet's tokens, so
 * it is skipped. Jupiter Lend's Earn receipt tokens are ordinary tokens in the wallet, so they are never added here. */
export async function getLenderDeposits(wallet: string, pricedMints: ReadonlySet<string>): Promise<LenderDeposits> {
  const [kamino, jupiter] = await Promise.all([settled(getKaminoDeposits(wallet)), settled(getJupiterDepositsUsd(wallet))]);
  const kaminoUsd =
    kamino.status === "ok"
      ? kamino.value.lendingUsd + kamino.value.vaults.reduce((sum, vault) => sum + (pricedMints.has(vault.sharesMint) ? 0 : vault.valueUsd), 0)
      : 0;
  return {
    valueUsd: kaminoUsd + (jupiter.status === "ok" ? jupiter.value : 0),
    unread: LENDERS.filter((_, index) => [kamino, jupiter][index].status === "unavailable"),
  };
}
