import "server-only";

import { unstable_rethrow } from "next/navigation";

const MAX_LOG_LENGTH = 300;

export const logFailure = (error: unknown) => console.error(String(error).slice(0, MAX_LOG_LENGTH));

/**
 * Call first in a catch that turns failures into an "unavailable" state. Next.js control-flow errors and cancelled
 * renders (an AbortError from a cache fill stopped mid-prerender) are not data failures and must reach Next.js. */
export function rethrowUnlessDataFailure(error: unknown): void {
  unstable_rethrow(error);
  if (error instanceof Error && error.name === "AbortError") throw error;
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

export type Settled<T> = { status: "ok"; value: T } | { status: "unavailable" };

/** Like `section`, for one value: a failure is logged and reported as unavailable, so it never reads as an empty answer. */
export async function settled<T>(load: Promise<T>): Promise<Settled<T>> {
  try {
    return { status: "ok", value: await load };
  } catch (error) {
    rethrowUnlessDataFailure(error);
    logFailure(error);
    return { status: "unavailable" };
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
