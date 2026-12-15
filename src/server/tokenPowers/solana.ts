import "server-only";

import { cacheLife } from "next/cache";
import { getMultipleAccounts } from "@/server/solanaRpc";
import { UNKNOWN_POWERS, type TokenPowers } from "./types";

type Extension = { extension: string; state?: { delegate?: string | null; authority?: string | null } };
type MintAccount = {
  data: {
    parsed?: {
      type: string;
      info: { mintAuthority: string | null; freezeAuthority: string | null; extensions?: Extension[] };
    };
  };
} | null;

const answer = (condition: boolean) => (condition ? "yes" : "no");

function readPowers(account: MintAccount): TokenPowers {
  const parsed = account?.data.parsed;
  if (parsed?.type !== "mint") return UNKNOWN_POWERS;
  const { mintAuthority, freezeAuthority, extensions = [] } = parsed.info;
  const stateOf = (name: string) => extensions.find((entry) => entry.extension === name)?.state;
  return {
    canFreeze: answer(freezeAuthority !== null),
    canTakeBack: answer(Boolean(stateOf("permanentDelegate")?.delegate)),
    canPause: answer(Boolean(stateOf("pausableConfig")?.authority)),
    canMint: answer(mintAuthority !== null),
  };
}

/** Reads each power from the mint account. CoinGecko returns null for many mints that do have a freeze authority. */
export async function getSolanaPowers(mints: string[]): Promise<Record<string, TokenPowers>> {
  return readSolanaPowers([...new Set(mints)].sort());
}

/** Cached by its argument, so callers pass the mints sorted and unique: the same set in another order reuses the entry. */
async function readSolanaPowers(unique: string[]): Promise<Record<string, TokenPowers>> {
  "use cache";
  cacheLife("listings");

  const accounts = await getMultipleAccounts<NonNullable<MintAccount>>(unique, "jsonParsed");
  return Object.fromEntries(unique.map((mint, index) => [mint, readPowers(accounts[index])]));
}
