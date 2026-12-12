import "server-only";

import { isAddress } from "@solana/kit";
import { headers } from "next/headers";
import { connection } from "next/server";
import { isOverLimit } from "@/server/requestLimit";

/** Reads the address from the URL and applies the request limit. `problem` is set when the wallet must not be loaded. */
export async function openWallet(params: Promise<{ address: string }>): Promise<{ address: string; problem: string | null }> {
  const address = decodeURIComponent((await params).address);
  if (!isAddress(address)) return { address, problem: "This is not a Solana address" };
  /** The request limit reads the clock, which Next.js allows only once the render is tied to a request. */
  await connection();
  if (isOverLimit(await headers())) return { address, problem: "Too many checks. Wait a minute and try again" };
  return { address, problem: null };
}
