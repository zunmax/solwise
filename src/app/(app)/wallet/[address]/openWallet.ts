import "server-only";

import { isAddress } from "@solana/kit";
import { overRequestLimit } from "@/server/requestLimit";

/** A malformed escape such as "%E0" makes `decodeURIComponent` throw; that address is simply not valid. */
function decodedOrNull(text: string): string | null {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}

/** Reads the address from the URL and applies the request limit. `problem` is set when the wallet must not be loaded. */
export async function openWallet(params: Promise<{ address: string }>): Promise<{ address: string; problem: string | null }> {
  const raw = (await params).address;
  const address = decodedOrNull(raw);
  if (address === null || !isAddress(address)) return { address: raw, problem: "This is not a Solana address" };
  if (await overRequestLimit()) return { address, problem: "Too many checks. Wait a minute and try again" };
  return { address, problem: null };
}
