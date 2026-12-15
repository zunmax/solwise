import "server-only";

import { Agent, fetch, type RequestInit } from "undici";

const TIMEOUT_MS = 12_000;
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 400;
/** A 429 that asks for a longer wait than this fails at once, so a rate-limited source cannot stall a page. */
const MAX_RATE_LIMIT_WAIT_MS = 4_000;
/** `x-ratelimit-reset` above this is a Unix time in seconds; below it, seconds from now. */
const UNIX_TIME_FLOOR = 1_000_000_000;

/** Every upstream call shares these connections. Undici's own `fetch` is used with its Agent, never Node's built-in copy.
It speaks HTTP/2 where the server offers it, so parallel calls to one host share one connection. Idle connections
stay open a minute instead of 4 seconds, so the next page load skips new TLS handshakes. */
const connections = new Agent({ keepAliveTimeout: 60_000 });

/** Carries the service name and status only, so a URL or key never reaches a log or a response. */
export class UpstreamError extends Error {
  constructor(
    readonly service: string,
    readonly status: number | "timeout" | "network",
  ) {
    super(`${service} request failed: ${status}`);
    this.name = "UpstreamError";
  }
}

/** `retryRateLimited: false` is for services whose 429 lasts until a per-minute quota resets, so a quick retry fails too.
`deadlineMs` is for slow endpoints: it bounds the whole call, every attempt included, in place of the per-attempt timeout. */
export type ReadOptions = { retryRateLimited?: boolean; deadlineMs?: number };

const isRetryable = (status: UpstreamError["status"], retryRateLimited: boolean) =>
  typeof status === "string" || status >= 500 || (status === 429 && retryRateLimited);

/** How long a 429 asks to wait, from `Retry-After` in seconds or the `x-ratelimit-reset` time; null when it does not say. */
function rateLimitWaitMs(headers: Pick<Headers, "get">): number | null {
  const retryAfter = Number(headers.get("retry-after"));
  if (retryAfter > 0) return retryAfter * 1000;
  const reset = Number(headers.get("x-ratelimit-reset"));
  if (!(reset > 0)) return null;
  return Math.max(0, reset > UNIX_TIME_FLOOR ? reset * 1000 - Date.now() : reset * 1000);
}

/** Sends a read-only request and parses JSON. A failed call may be sent again, so never use it for a request that changes state. */
export async function readJson<T>(
  service: string,
  url: string | URL,
  init?: RequestInit,
  { retryRateLimited = true, deadlineMs }: ReadOptions = {},
): Promise<T> {
  const deadline = deadlineMs === undefined ? null : Date.now() + deadlineMs;
  const timeLeft = () => (deadline === null ? TIMEOUT_MS : deadline - Date.now());
  let failure = new UpstreamError(service, "network");
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    let waitMs: number | null = null;
    try {
      const response = await fetch(url, { ...init, dispatcher: connections, signal: AbortSignal.timeout(timeLeft()) });
      if (response.ok) return (await response.json()) as T;
      /** An unread body holds its connection until garbage collection, which can stall the shared pool. */
      await response.body?.cancel();
      failure = new UpstreamError(service, response.status);
      if (response.status === 429) waitMs = rateLimitWaitMs(response.headers);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      failure = new UpstreamError(service, timedOut ? "timeout" : "network");
    }
    if (!isRetryable(failure.status, retryRateLimited) || attempt === ATTEMPTS - 1) break;
    const delayMs = waitMs ?? RETRY_DELAY_MS * 2 ** attempt;
    if ((waitMs !== null && waitMs > MAX_RATE_LIMIT_WAIT_MS) || delayMs >= timeLeft()) break;
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
  throw failure;
}
