import "server-only";

import { getBase58Encoder } from "@solana/kit";
import { cacheLife } from "next/cache";
import { EVM_RPC_URLS } from "@/server/config";
import { readJson } from "@/server/http";
import type { TokenPowers, Unread } from "./types";

/** Function selectors (first 4 bytes of the keccak-256 of the signature) that give an issuer each power. Contracts name
these functions differently, so a power is "yes" when any of its functions exists and "unknown" otherwise, never "no". */
const POWER_SELECTORS: Record<keyof TokenPowers, Record<string, string>> = {
  canFreeze: {
    f9f92be4: "blacklist(address)",
    "0ecb93c0": "addBlackList(address)",
    "44337ea1": "addToBlacklist(address)",
    "3c7c9b90": "addToBlockedList(address)",
    "8d1fdf2f": "freeze(address)",
    f26c159f: "freezeAccount(address)",
    "7c0a893d": "blockAccount(address)",
    "97c3ccd8": "ban(address)",
    d01dd6d2: "setBlacklisted(address,bool)",
    "9155e083": "updateBlacklist(address,bool)",
    a0c3c9e7: "addBlocked(address)",
    "228b547e": "addToDenylist(address)",
    "0de2731d": "setDenyList(address)",
    c4c06bc1: "denyList()",
    fe575a87: "isBlacklisted(address)",
    e47d6060: "isBlackListed(address)",
    "59bf1abe": "getBlackListStatus(address)",
    e5839836: "isFrozen(address)",
    d0516650: "frozen(address)",
    fbac3951: "isBlocked(address)",
    "97f735d5": "isBanned(address)",
    e877a526: "isDenylisted(address)",
  },
  canTakeBack: {
    f3bdc228: "destroyBlackFunds(address)",
    "0e27a385": "destroyBlockedFunds(address)",
    e2f72f03: "wipeFrozenAddress(address)",
    eb9253c0: "seize(address,uint256)",
    "33bebb77": "forceTransfer(address,address,uint256)",
    f3df317e: "clawback(address,uint256)",
    "988749d1": "wipe(address)",
    "47298f82": "confiscate(address,uint256)",
    a0776b82: "redistributeLockedAmount(address,address)",
    "97e76a19": "burnFromBlacklisted(address)",
    "066104e7": "destroyFrozenFunds(address)",
    "7c00899d": "burnFrozen(address)",
  },
  canPause: {
    "8456cb59": "pause()",
    "5c975abb": "paused()",
  },
  canMint: {
    "40c10f19": "mint(address,uint256)",
    a0712d68: "mint(uint256)",
    "156e29f6": "mint(address,uint256,uint256)",
    "94d008ef": "mint(address,uint256,bytes)",
    cc872b66: "issue(uint256)",
    "867904b4": "issue(address,uint256)",
    "4e44d956": "configureMinter(address,uint256)",
    b921e163: "increaseSupply(uint256)",
    "076bdc36": "increaseSupplyToAddress(uint256,address)",
    "449a52f8": "mintTo(address,uint256)",
    "6a257ebc": "minter_mint(address,uint256)",
    b4f56b26: "pool_mint(address,uint256)",
  },
};

/** Storage slots where proxies keep their implementation: EIP-1967, ZeppelinOS (USDC) and EIP-1822, then the EIP-1967 beacon. */
const IMPLEMENTATION_SLOTS = [
  "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc",
  "0x7050c9e0f4ca769c69bd3a8ef740bc37934f8e2c036e5a723fd8ee048ed3f8c3",
  "0xc5f16f0fcc639fa48a6947836d9850f504798523bf8c9a3a87d5876cf622bcf7",
  "0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50",
];
/** implementation(), answered by proxies that keep their implementation in a custom slot (TrueUSD) and by beacons. */
const IMPLEMENTATION_CALL = "0x5c60da1b";
/** Registries that map each function to the contract running it: Paxos getFacet(bytes4) and EIP-2535 facetAddress(bytes4). */
const FACET_REGISTRIES = ["112b6a67", "cdffacc6"];
/** EIP-1167 minimal proxies carry the implementation address right after this prefix. */
const MINIMAL_PROXY_PREFIX = "0x363d3d373d3d3d363d73";
const MAX_PROXY_DEPTH = 3;
/** X Layer refuses batches of 12 calls and HyperEVM of 24, so every chain gets batches of at most 10. */
const MAX_BATCH = 10;
/** TronGrid rejects batches under its credit limit and answers 429 to quick bursts, so Tron sends spaced single calls. */
const UNBATCHED_CHAINS = new Set(["tron"]);
const UNBATCHED_GAP_MS = 250;

type RpcCall = { method: string; params: unknown[] };
type RpcReply = { id: number; result?: string };

async function rpc(chain: string, calls: RpcCall[]): Promise<(string | null)[]> {
  const url = EVM_RPC_URLS[chain];
  const unbatched = UNBATCHED_CHAINS.has(chain);
  const size = unbatched ? 1 : MAX_BATCH;
  const replies: RpcReply[] = [];
  for (let offset = 0; offset < calls.length; offset += size) {
    if (unbatched && offset > 0) await new Promise((resolve) => setTimeout(resolve, UNBATCHED_GAP_MS));
    const batch = calls.slice(offset, offset + size).map((call, index) => ({ jsonrpc: "2.0", id: offset + index, ...call }));
    const reply = await readJson<RpcReply[] | RpcReply>(`${chain} RPC`, url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(unbatched ? batch[0] : batch),
    });
    replies.push(...(Array.isArray(reply) ? reply : [reply]));
  }
  const byId = new Map(replies.map((reply) => [reply.id, reply.result ?? null]));
  return calls.map((_, index) => byId.get(index) ?? null);
}

/** Tron addresses are base58check with a 0x41 prefix byte; its Ethereum-style endpoint takes the 20 bytes after it as hex. */
function toRpcAddress(chain: string, address: string): string {
  if (chain !== "tron") return address.toLowerCase();
  const bytes = getBase58Encoder().encode(address);
  return "0x" + Buffer.from(bytes.slice(1, 21)).toString("hex");
}

const addressFromWord = (word: string | null) =>
  word && /^0x[0-9a-f]{64}$/i.test(word) && BigInt(word) !== BigInt(0) ? "0x" + word.slice(-40).toLowerCase() : null;

/** Follows proxies to the code that runs, returning the bytecode of every contract on the way. */
async function readCodeChain(chain: string, contract: string): Promise<string[]> {
  const codes: string[] = [];
  const seen = new Set<string>();
  let queue = [contract];
  for (let depth = 0; depth < MAX_PROXY_DEPTH && queue.length; depth++) {
    queue = queue.filter((address) => !seen.has(address));
    queue.forEach((address) => seen.add(address));
    const perAddress = 2 + IMPLEMENTATION_SLOTS.length;
    const replies = await rpc(
      chain,
      queue.flatMap((address) => [
        { method: "eth_getCode", params: [address, "latest"] },
        { method: "eth_call", params: [{ to: address, data: IMPLEMENTATION_CALL }, "latest"] },
        ...IMPLEMENTATION_SLOTS.map((slot) => ({ method: "eth_getStorageAt", params: [address, slot, "latest"] })),
      ]),
    );
    const next: string[] = [];
    queue.forEach((_, index) => {
      const [code, implementationCall, ...slots] = replies.slice(index * perAddress, (index + 1) * perAddress);
      /** `eth_getCode` answers "0x" for an address without code, so no result at all is an RPC error, not "no contract". */
      if (code === null) throw new Error(`${chain} RPC returned no code for ${queue[index]}`);
      if (code !== "0x") codes.push(code.toLowerCase());
      if (code?.toLowerCase().startsWith(MINIMAL_PROXY_PREFIX)) next.push("0x" + code.slice(22, 62).toLowerCase());
      for (const word of [implementationCall, ...slots]) {
        const found = addressFromWord(word);
        if (found) next.push(found);
      }
    });
    queue = next;
  }
  return codes;
}

/** Contracts that route functions through a registry: asks it which of the power functions are registered. */
async function readRegisteredSelectors(chain: string, contract: string, code: string): Promise<Set<string>> {
  const registry = FACET_REGISTRIES.find((selector) => code.includes("63" + selector));
  if (!registry) return new Set();
  const candidates = Object.values(POWER_SELECTORS).flatMap((selectors) => Object.keys(selectors));
  const replies = await rpc(
    chain,
    candidates.map((selector) => ({
      method: "eth_call",
      params: [{ to: contract, data: "0x" + registry + selector.padEnd(64, "0") }, "latest"],
    })),
  );
  return new Set(candidates.filter((_, index) => addressFromWord(replies[index])));
}

/** Shorter than this is not a contract: an empty account or a one-byte marker such as Tempo's native token. */
const MIN_CONTRACT_HEX = 2 + 8;

/** Reads which issuer powers a token contract has from its code, following proxies to the implementation. A function
appears in compiled code as PUSH4 (0x63) followed by its selector. Returns "unreadable-chain" for chains without an
endpoint and "no-contract" when the address holds no contract code. */
export async function getEvmPowers(chain: string, contract: string): Promise<TokenPowers | Unread> {
  "use cache";
  cacheLife("listings");

  if (!Object.hasOwn(EVM_RPC_URLS, chain)) return "unreadable-chain";
  const address = toRpcAddress(chain, contract);
  const codes = await readCodeChain(chain, address);
  if (!codes.some((code) => code.length >= MIN_CONTRACT_HEX)) return "no-contract";
  const code = codes.join("");
  const registered = await readRegisteredSelectors(chain, address, code);
  const has = (power: keyof TokenPowers) =>
    Object.keys(POWER_SELECTORS[power]).some((selector) => registered.has(selector) || code.includes("63" + selector))
      ? ("yes" as const)
      : ("unknown" as const);
  return { canFreeze: has("canFreeze"), canTakeBack: has("canTakeBack"), canPause: has("canPause"), canMint: has("canMint") };
}
