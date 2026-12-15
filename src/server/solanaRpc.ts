import "server-only";

import { solanaRpcUrl } from "@/server/config";
import { readJson } from "@/server/http";

/** The RPC accepts at most this many addresses in one getMultipleAccounts call. */
const ACCOUNTS_PER_REQUEST = 100;

type Encoding = "jsonParsed" | "base64";

/** Reads accounts in batches sent side by side, keeping the input order. A missing account comes back as null. */
export async function getMultipleAccounts<T>(addresses: string[], encoding: Encoding): Promise<(T | null)[]> {
  const batches = Array.from({ length: Math.ceil(addresses.length / ACCOUNTS_PER_REQUEST) }, (_, index) =>
    addresses.slice(index * ACCOUNTS_PER_REQUEST, (index + 1) * ACCOUNTS_PER_REQUEST),
  );
  const responses = await Promise.all(
    batches.map((batch) =>
      readJson<{ result?: { value: (T | null)[] } }>("Solana RPC", solanaRpcUrl(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getMultipleAccounts", params: [batch, { encoding }] }),
      }),
    ),
  );
  return responses.flatMap((response) => {
    if (!response.result) throw new Error("Solana RPC returned an error for getMultipleAccounts");
    return response.result.value;
  });
}

export type RawAccount = { owner: string; data: [string, "base64"] };

/** A byte match on account data: `bytes` is base58, as the RPC expects. */
export type MemcmpFilter = { offset: number; bytes: string };

/**
 * Accounts of one program that match every filter, with only `slice` of each account's data, so a listing of hundreds
 * of accounts stays small. */
export async function getProgramAccountSlices(
  program: string,
  filters: MemcmpFilter[],
  slice: { offset: number; length: number },
): Promise<{ pubkey: string; account: RawAccount }[]> {
  const response = await readJson<{ result?: { pubkey: string; account: RawAccount }[] }>("Solana RPC", solanaRpcUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getProgramAccounts",
      params: [program, { encoding: "base64", dataSlice: slice, filters: filters.map((memcmp) => ({ memcmp })) }],
    }),
  });
  if (!response.result) throw new Error("Solana RPC returned an error for getProgramAccounts");
  return response.result;
}
