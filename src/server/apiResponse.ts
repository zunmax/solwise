import "server-only";

import { isOverLimit } from "./requestLimit";

const MAX_LOG_LENGTH = 300;

const errorResponse = (status: number, error: string) => Response.json({ error }, { status });
const logFailure = (error: unknown) => console.error(String(error).slice(0, MAX_LOG_LENGTH));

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

export type Section<T> = { status: "ok"; items: T[] } | { status: "unavailable" };

/** Lets one failing source blank only its own section. Errors thrown inside `use cache` arrive here without their class. */
export async function section<T>(load: Promise<T[]>): Promise<Section<T>> {
  try {
    return { status: "ok", items: await load };
  } catch (error) {
    logFailure(error);
    return { status: "unavailable" };
  }
}
