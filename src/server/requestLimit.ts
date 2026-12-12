import "server-only";

const WINDOW_MS = 60_000;
const REQUESTS_PER_WINDOW = 60;
const MAX_TRACKED_CLIENTS = 10_000;

const windows = new Map<string, { startedAt: number; count: number }>();

/** Counts per server instance: several instances each allow the full limit. Pages and API routes share one count. */
export function isOverLimit(headers: Pick<Headers, "get">): boolean {
  const client = headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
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
