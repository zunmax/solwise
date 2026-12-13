"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/** One data load on a page. `source` names its provider, then what is read, such as "CoinGecko markets". */
export type Stage = { id: string; label: string; source: string };
type Outcome = "done" | "failed";

const StageContext = createContext<{ stages: Stage[]; outcomes: Record<string, Outcome>; finish: (id: string, outcome: Outcome) => void } | null>(
  null,
);

/** Records which of a page's loads have arrived or failed, for the page's progress display to read. */
export function StageProvider({ stages, children }: { stages: Stage[]; children: ReactNode }) {
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const finish = useCallback(
    (id: string, outcome: Outcome) => setOutcomes((current) => (current[id] ? current : { ...current, [id]: outcome })),
    [],
  );
  const value = useMemo(() => ({ stages, outcomes, finish }), [stages, outcomes, finish]);
  return <StageContext.Provider value={value}>{children}</StageContext.Provider>;
}

/** Rendered inside streamed content, so a step turns done exactly when its data reaches the page. */
export function StageDone({ id, failed = false }: { id: string; failed?: boolean }) {
  const finish = useContext(StageContext)?.finish;
  useEffect(() => finish?.(id, failed ? "failed" : "done"), [finish, id, failed]);
  return null;
}
