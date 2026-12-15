"use client";

import { useEffect, useSyncExternalStore } from "react";
import { formatPercent } from "@/lib/format";
import { readStored, writeStored } from "@/lib/storage";
import { HOUR_MS } from "@/lib/units";
import styles from "./SinceLastVisit.module.css";

/** The market as one visit saw it. `time` is in milliseconds. */
type Snapshot = { time: number; marketCapUsd: number; solUsd: number | null; fearGreed: number | null };
/** `base` is the last visit before this one; `latest` is this one, kept so the next visit can compare against it. */
type Visits = { base: Snapshot | null; latest: Snapshot | null };

const STORAGE_KEY = "solwise:visits";
const CHANGE_EVENT = "solwise:visits-change";
/** Reloads within this long count as the same visit, so the line keeps comparing with the visit before. */
const SAME_VISIT_MS = HOUR_MS;
const EMPTY: Visits = { base: null, latest: null };

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/** Saved values come from the browser, so each one is checked before use. */
function parseSnapshot(value: unknown): Snapshot | null {
  if (!value || typeof value !== "object") return null;
  const saved = value as Record<string, unknown>;
  if (!isNumber(saved.time) || !isNumber(saved.marketCapUsd)) return null;
  return {
    time: saved.time,
    marketCapUsd: saved.marketCapUsd,
    solUsd: isNumber(saved.solUsd) ? saved.solUsd : null,
    fearGreed: isNumber(saved.fearGreed) ? saved.fearGreed : null,
  };
}

/** Returns the same object until the saved text changes, as `useSyncExternalStore` requires. */
let cachedRaw: string | null | undefined;
let cached = EMPTY;
function readVisits(): Visits {
  const raw = readStored(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const saved = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      cached = { base: parseSnapshot(saved.base), latest: parseSnapshot(saved.latest) };
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function ago(time: number, now: number): string {
  const hours = Math.round((now - time) / HOUR_MS);
  if (hours < 48) return `${Math.max(1, hours)} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  return `${days} days ago`;
}

const change = (now: number, then: number) => formatPercent((now / then - 1) * 100, true);

/**
 * One line on what moved since this browser's last visit: the whole market's value, SOL's price and the Fear & Greed
 * reading. Kept in this browser only; nothing is sent anywhere. */
export function SinceLastVisit({ marketCapUsd, solUsd, fearGreed }: Omit<Snapshot, "time">) {
  const visits = useSyncExternalStore(subscribe, readVisits, () => null);

  useEffect(() => {
    const saved = readVisits();
    const now = Date.now();
    const base = saved.latest && now - saved.latest.time >= SAME_VISIT_MS ? saved.latest : saved.base;
    writeStored(STORAGE_KEY, JSON.stringify({ base, latest: { time: now, marketCapUsd, solUsd, fearGreed } }));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, [marketCapUsd, solUsd, fearGreed]);

  let line: string;
  if (visits === null) line = "Looking up what changed since your last visit.";
  else if (!visits.base) line = "This is your first visit from this browser. Next time, this line shows what moved since today.";
  else {
    const { base } = visits;
    const parts = [`the market's value ${change(marketCapUsd, base.marketCapUsd)}`];
    if (solUsd !== null && base.solUsd !== null) parts.push(`SOL ${change(solUsd, base.solUsd)}`);
    if (fearGreed !== null && base.fearGreed !== null) parts.push(`Fear & Greed ${base.fearGreed} → ${fearGreed}`);
    line = `Since your visit ${ago(base.time, visits.latest?.time ?? base.time)}: ${parts.join(", ")}.`;
  }

  return (
    <p className={styles.line} aria-live="polite">
      {line}
    </p>
  );
}
