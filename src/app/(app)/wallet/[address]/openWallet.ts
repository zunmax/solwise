import "server-only";

import { isAddress } from "@solana/kit";
import { overRequestLimit } from "@/server/requestLimit";

/** Reads the address from the URL and applies the request limit. `problem` is set when the wallet must not be loaded. */
export async function openWallet(params: Promise<{ address: string }>): Promise<{ address: string; problem: string | null }> {
  const address = decodeURIComponent((await params).address);
  if (!isAddress(address)) return { address, problem: "This is not a Solana address" };
  if (await overRequestLimit()) return { address, problem: "Too many checks. Wait a minute and try again" };
  return { address, problem: null };
}
