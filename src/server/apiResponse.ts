import "server-only";

import { unstable_rethrow } from "next/navigation";
import { isOverLimit } from "./requestLimit";

const MAX_LOG_LENGTH = 300;

const errorResponse = (status: number, error: string) => Response.json({ error }, { status });
export const logFailure = (error: unknown) => console.error(String(error).slice(0, MAX_LOG_LENGTH));

/**
 * Call first in a catch that turns failures into an "unavailable" state. Next.js control-flow errors and cancelled
 * renders (an AbortError from a cache fill stopped mid-prerender) are not data failures and must reach Next.js. */
export function rethrowUnlessDataFailure(error: unknown): void {
  unstable_rethrow(error);
  if (error instanceof Error && error.name === "AbortError") throw error;
}

/** Runs a read-only handler behind the request limit. `load` returns null when the requested item does not exist. */
export async function respond(request: Request, load: () => Promise<object | null>): Promise<Response> {
  if (isOverLimit(request.headers)) return errorResponse(429, "Too many requests");
  try {
    const body = await load();
    return body ? Response.json(body) : errorResponse(404, "Not found");
  } catch (error) {
    logFailure(error);
    return errorResponse(502, "Data is unavailable right now");
  }
}

/** Lets one failing read blank only the figure it feeds: the failure is logged and the figure becomes unknown. */
export async function orNull<T>(load: Promise<T>): Promise<T | null> {
  try {
    return await load;
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return null;
  }
}

export type Section<T> = { status: "ok"; items: T[] } | { status: "unavailable" };

/** Lets one failing source blank only its own section. Errors thrown inside `use cache` arrive here without their class. */
export async function section<T>(load: Promise<T[]>): Promise<Section<T>> {
  try {
    return { status: "ok", items: await load };
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return { status: "unavailable" };
  }
}
