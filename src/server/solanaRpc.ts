import "server-only";

import { getAddressDecoder } from "@solana/kit";
import { chunk } from "@/lib/chunk";
import { solanaRpcUrl } from "@/server/config";
import { readJson } from "@/server/http";

/** The RPC accepts at most this many addresses in one getMultipleAccounts call. */
const ACCOUNTS_PER_REQUEST = 100;

const addressDecoder = getAddressDecoder();

type Encoding = "jsonParsed" | "base64";

/** Reads accounts in batches sent side by side, keeping the input order. A missing account comes back as null. */
export async function getMultipleAccounts<T>(addresses: string[], encoding: Encoding): Promise<(T | null)[]> {
  const batches = chunk(addresses, ACCOUNTS_PER_REQUEST);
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

/** Little-endian readers over an account's data, by byte offset. */
export function accountReader(account: RawAccount) {
  const bytes = Buffer.from(account.data[0], "base64");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    bool: (offset: number) => view.getUint8(offset) === 1,
    u8: (offset: number) => view.getUint8(offset),
    i8: (offset: number) => view.getInt8(offset),
    u16: (offset: number) => view.getUint16(offset, true),
    u32: (offset: number) => view.getUint32(offset, true),
    u64: (offset: number) => Number(view.getBigUint64(offset, true)),
    pubkey: (offset: number): string => addressDecoder.decode(bytes.subarray(offset, offset + 32)),
  };
}

/** A byte match on account data: `bytes` is base58, as the RPC expects. */
type MemcmpFilter = { offset: number; bytes: string };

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
