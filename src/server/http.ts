import "server-only";

const TIMEOUT_MS = 12_000;
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 400;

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

const isRetryable = (status: UpstreamError["status"]) =>
  typeof status === "string" || status === 429 || status >= 500;

/** Sends a read-only request and parses JSON. Every call is retried, so never use it for a request that changes state. */
export async function readJson<T>(service: string, url: string | URL, init?: RequestInit): Promise<T> {
  let failure = new UpstreamError(service, "network");
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * 2 ** (attempt - 1)));
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.ok) return (await response.json()) as T;
      failure = new UpstreamError(service, response.status);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "TimeoutError";
      failure = new UpstreamError(service, timedOut ? "timeout" : "network");
    }
    if (!isRetryable(failure.status)) break;
  }
  throw failure;
}
