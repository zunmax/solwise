import "server-only";

import { headers } from "next/headers";
import { connection } from "next/server";

const WINDOW_MS = 60_000;
/** Each new wallet or token costs CoinGecko about ten calls, so this keeps one visitor well under the plan's per-minute limit. */
const REQUESTS_PER_WINDOW = 20;
const MAX_TRACKED_CLIENTS = 10_000;

const windows = new Map<string, { startedAt: number; count: number }>();

/** Counts per server instance: several instances each allow the full limit. Every page that calls this shares one count. */
function isOverLimit(requestHeaders: Pick<Headers, "get">): boolean {
  /** The last hop is the one the nearest proxy added; earlier ones can be written by the visitor to dodge the limit. */
  const client = requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
  const now = Date.now();
  const current = windows.get(client);
  if (current && now - current.startedAt < WINDOW_MS) {
    current.count += 1;
    return current.count > REQUESTS_PER_WINDOW;
  }
  if (windows.size >= MAX_TRACKED_CLIENTS) windows.delete(windows.keys().next().value!);
  windows.delete(client);
  windows.set(client, { startedAt: now, count: 1 });
  return false;
}

/** Counts this request against its visitor's limit. The limit reads the clock, which Next.js allows only once the render is tied to a request. */
export async function overRequestLimit(): Promise<boolean> {
  await connection();
  return isOverLimit(await headers());
}
