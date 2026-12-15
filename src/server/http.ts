import "server-only";

import { Agent, fetch, type RequestInit } from "undici";

const TIMEOUT_MS = 12_000;
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 400;

/**
 * Every upstream call shares these connections. Undici's own `fetch` is used with its Agent, never Node's built-in copy.
 * It speaks HTTP/2 where the server offers it, so parallel calls to one host share one connection. Idle connections
 * stay open a minute instead of 4 seconds, so the next page load skips new TLS handshakes. */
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

/** `retryRateLimited: false` is for services whose 429 lasts until a per-minute quota resets, so a quick retry fails too. */
type ReadOptions = { retryRateLimited?: boolean };

const isRetryable = (status: UpstreamError["status"], retryRateLimited: boolean) =>
  typeof status === "string" || status >= 500 || (status === 429 && retryRateLimited);

/** Sends a read-only request and parses JSON. Every call is retried, so never use it for a request that changes state. */
export async function readJson<T>(
  service: string,
  url: string | URL,
  init?: RequestInit,
  { retryRateLimited = true }: ReadOptions = {},
): Promise<T> {
  let failure = new UpstreamError(service, "network");
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * 2 ** (attempt - 1)));
    try {
      const response = await fetch(url, { ...init, dispatcher: connections, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.ok) return (await response.json()) as T;
      failure = new UpstreamError(service, response.status);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      failure = new UpstreamError(service, timedOut ? "timeout" : "network");
    }
    if (!isRetryable(failure.status, retryRateLimited)) break;
  }
  throw failure;
}
