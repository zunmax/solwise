import "server-only";

import { cacheLife } from "next/cache";
import { coingecko } from "./client";

/** A short note CoinGecko writes about something that happened to a coin, such as an exploit, a launch or a price move. */
export type CoinEvent = { title: string; summary: string; postedAt: number };

type InsightRow = { title: string; description: string; posted_at: string };

const EVENTS_READ = 20;

/** The coin's latest events, newest first. Some coins have none for months, so each keeps its date. */
export async function getCoinEvents(coinId: string): Promise<CoinEvent[]> {
  "use cache";
  cacheLife("market");

  const rows = await coingecko<InsightRow[]>("/insights", { coin_id: coinId, per_page: EVENTS_READ });
  /** The feed can list one note twice, with the same title and time. */
  const unique = new Map(rows.map((row) => [`${row.posted_at}:${row.title}`, row]));
  return [...unique.values()]
    .map((row) => ({ title: row.title, summary: row.description, postedAt: Date.parse(row.posted_at) }))
    .sort((a, b) => b.postedAt - a.postedAt);
}
