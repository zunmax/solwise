"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";

/** One data load on a page. `source` names its provider, then what is read, such as "CoinGecko markets". */
export type Stage = { id: string; label: string; source: string };
export type Outcome = "done" | "failed";

type StageState = {
  stages: Stage[];
  outcomes: Record<string, Outcome>;
  /** Seconds from the start of loading to each outcome. */
  seconds: Record<string, number>;
  startedAt: number;
  retrying: boolean;
  finish: (id: string, outcome: Outcome) => void;
  retry: () => void;
  /** Rises after each retry, so every `StageDone` reports its fresh result again. */
  attempt: number;
};

const StageContext = createContext<StageState | null>(null);

export const useStages = () => useContext(StageContext);

/**
 * Records which of a page's loads have arrived or failed, and when. Retry reloads the page's data and clears the
 * failed loads, so they report again once the fresh data has rendered. */
export function StageProvider({ stages, children }: { stages: Stage[]; children: ReactNode }) {
  const router = useRouter();
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const [seconds, setSeconds] = useState<Record<string, number>>({});
  const [startedAt, setStartedAt] = useState(() => performance.now());
  /** `finish` reads the start time from here, so it stays the same function and loads do not report twice. */
  const startRef = useRef(startedAt);
  const [attempt, setAttempt] = useState(0);
  const [retrying, startRetry] = useTransition();
  const waitingForRetry = useRef(false);

  const finish = useCallback((id: string, outcome: Outcome) => {
    setOutcomes((current) => (current[id] === outcome ? current : { ...current, [id]: outcome }));
    setSeconds((current) => (id in current ? current : { ...current, [id]: (performance.now() - startRef.current) / 1000 }));
  }, []);

  const retry = useCallback(() => {
    const failed = Object.keys(outcomes).filter((id) => outcomes[id] === "failed");
    const keep = <T,>(record: Record<string, T>) => Object.fromEntries(Object.entries(record).filter(([id]) => !failed.includes(id)));
    setOutcomes(keep);
    setSeconds(keep);
    startRef.current = performance.now();
    setStartedAt(startRef.current);
    waitingForRetry.current = true;
    startRetry(() => router.refresh());
  }, [outcomes, router]);

  /** The refresh has rendered once its transition ends; only then do the loads report their new results. */
  useEffect(() => {
    if (!retrying && waitingForRetry.current) {
      waitingForRetry.current = false;
      setAttempt((current) => current + 1);
    }
  }, [retrying]);

  const value = useMemo(
    () => ({ stages, outcomes, seconds, startedAt, retrying, finish, retry, attempt }),
    [stages, outcomes, seconds, startedAt, retrying, finish, retry, attempt],
  );
  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}

/** Rendered inside streamed content, so a step turns done exactly when its data reaches the page. */
export function StageDone({ id, failed = false }: { id: string; failed?: boolean }) {
  const context = useContext(StageContext);
  const finish = context?.finish;
  const attempt = context?.attempt;
  useEffect(() => finish?.(id, failed ? "failed" : "done"), [finish, id, failed, attempt]);
  return null;
}
