import "server-only";

import { cacheLife } from "next/cache";
import { EVM_RPC_URLS } from "@/server/config";
import { readJson } from "@/server/http";
import { UNKNOWN_POWERS, type TokenPowers } from "./types";

const PROBE_ADDRESS = "000000000000000000000000000000000000dead".padStart(64, "0");
const FREEZE_CHECKS = {
  "isBlacklisted(address)": "0xfe575a87",
  "isBlackListed(address)": "0x59bf1abe",
  "isFrozen(address)": "0xe5839836",
  "frozen(address)": "0xd0516650",
  "isBlocked(address)": "0xfbac3951",
};
const PAUSED = "0x5c975abb";
/** No contract defines this function, so an answer to it means the contract answers every call. */
const UNDEFINED_FUNCTION = "0xdeadc0de";

type RpcReply = { id: number; result?: string };

const isBoolean = (result: string | undefined) => /^0x0{63}[01]$/.test(result ?? "");

/** Solidity contracts name these functions differently, so a missing function leaves the answer unknown, never "no". */
export async function getEvmPowers(chain: string, contract: string): Promise<TokenPowers> {
  "use cache";
  cacheLife("listings");

  const rpcUrl = EVM_RPC_URLS[chain];
  if (!rpcUrl) return UNKNOWN_POWERS;

  const calls = [...Object.values(FREEZE_CHECKS).map((selector) => selector + PROBE_ADDRESS), PAUSED, UNDEFINED_FUNCTION];
  const replies = await readJson<RpcReply[]>(`${chain} RPC`, rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      calls.map((data, id) => ({ jsonrpc: "2.0", id, method: "eth_call", params: [{ to: contract, data }, "latest"] })),
    ),
  });
  const answered = new Set(replies.filter((reply) => isBoolean(reply.result)).map((reply) => calls[reply.id]));
  if (answered.has(UNDEFINED_FUNCTION)) return UNKNOWN_POWERS;

  const canFreeze = calls.slice(0, Object.keys(FREEZE_CHECKS).length).some((call) => answered.has(call));
  return {
    ...UNKNOWN_POWERS,
    canFreeze: canFreeze ? "yes" : "unknown",
    canPause: answered.has(PAUSED) ? "yes" : "unknown",
  };
}
