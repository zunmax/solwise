import "server-only";

import { orNull } from "@/server/dataFailure";
import { getCoinEvents, type CoinEvent } from "@/server/coingecko/insights";
import { EARN_PLATFORMS } from "./platforms";

export type PlatformEvent = CoinEvent & { about: string };

const EVENTS_SHOWN = 30;

/**
 * The latest events across the yield finder's platforms, newest first, each naming its platform. A note about two
 * platforms is listed once, under the first. Null only when no platform's events could be read. */
export async function getPlatformEvents(): Promise<PlatformEvent[] | null> {
  const lists = await Promise.all(EARN_PLATFORMS.map((platform) => orNull(getCoinEvents(platform.coinId))));
  if (lists.every((list) => list === null)) return null;
  const unique = new Map<string, PlatformEvent>();
  lists.forEach((list, index) => {
    for (const event of list ?? []) {
      const key = `${event.postedAt}:${event.title}`;
      if (!unique.has(key)) unique.set(key, { ...event, about: EARN_PLATFORMS[index].name });
    }
  });
  return [...unique.values()].sort((a, b) => b.postedAt - a.postedAt).slice(0, EVENTS_SHOWN);
}
