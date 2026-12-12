import "server-only";

import { solanaRpcUrl } from "@/server/config";
import { readJson } from "@/server/http";

/** The RPC accepts at most this many addresses in one getMultipleAccounts call. */
const ACCOUNTS_PER_REQUEST = 100;

type Encoding = "jsonParsed" | "base64";

/** Reads accounts in batches, keeping the input order. A missing account comes back as null. */
export async function getMultipleAccounts<T>(addresses: string[], encoding: Encoding): Promise<(T | null)[]> {
  const accounts: (T | null)[] = [];
  for (let start = 0; start < addresses.length; start += ACCOUNTS_PER_REQUEST) {
    const batch = addresses.slice(start, start + ACCOUNTS_PER_REQUEST);
    const response = await readJson<{ result?: { value: (T | null)[] } }>("Solana RPC", solanaRpcUrl(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getMultipleAccounts", params: [batch, { encoding }] }),
    });
    if (!response.result) throw new Error("Solana RPC returned an error for getMultipleAccounts");
    accounts.push(...response.result.value);
  }
  return accounts;
}

export type RawAccount = { owner: string; data: [string, "base64"] };
