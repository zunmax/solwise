import "server-only";

import { cacheLife } from "next/cache";
import { solanaRpcUrl } from "@/server/config";
import { readJson } from "@/server/http";
import { UNKNOWN_POWERS, type TokenPowers } from "./types";

const ACCOUNTS_PER_REQUEST = 100;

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

async function readMintAccounts(mints: string[]): Promise<MintAccount[]> {
  const response = await readJson<{ result?: { value: MintAccount[] } }>("Solana RPC", solanaRpcUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getMultipleAccounts",
      params: [mints, { encoding: "jsonParsed" }],
    }),
  });
  if (!response.result) throw new Error("Solana RPC returned an error for getMultipleAccounts");
  return response.result.value;
}

/** Reads each power from the mint account. CoinGecko returns null for many mints that do have a freeze authority. */
export async function getSolanaPowers(mints: string[]): Promise<Record<string, TokenPowers>> {
  "use cache";
  cacheLife("listings");

  const unique = [...new Set(mints)].sort();
  const powers: Record<string, TokenPowers> = {};
  for (let start = 0; start < unique.length; start += ACCOUNTS_PER_REQUEST) {
    const batch = unique.slice(start, start + ACCOUNTS_PER_REQUEST);
    const accounts = await readMintAccounts(batch);
    batch.forEach((mint, index) => (powers[mint] = readPowers(accounts[index])));
  }
  return powers;
}
