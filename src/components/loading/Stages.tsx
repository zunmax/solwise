"use client";

import { Alert02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Elapsed } from "./Elapsed";
import { Spinner } from "./Spinner";
import styles from "./Stages.module.css";

/** One data load on a page. `source` names the request behind it, such as "CoinGecko /coins/markets"; it stays shown as the page's credit. */
export type Stage = { id: string; label: string; source: string };
type Outcome = "done" | "failed";

const StageContext = createContext<{ stages: Stage[]; outcomes: Record<string, Outcome>; finish: (id: string, outcome: Outcome) => void } | null>(
  null,
);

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

export function StageBar() {
  const context = useContext(StageContext);
  if (!context) return null;
  const { stages, outcomes } = context;
  const current = stages.find((stage) => !outcomes[stage.id]);
  const failed = stages.filter((stage) => outcomes[stage.id] === "failed").length;

  return (
    <div className={styles.bar}>
      <ol className={styles.steps} aria-label="Loading steps">
        {stages.map((stage, index) => {
          const outcome = stage.id in outcomes ? outcomes[stage.id] : undefined;
          const state = outcome ?? (stage === current ? "current" : "waiting");
          return (
            <li key={stage.id} className={`${styles.step} ${styles[state]}`}>
              <span className={styles.marker}>
                {outcome === "done" && <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.4} />}
                {outcome === "failed" && <HugeiconsIcon icon={Alert02Icon} size={14} strokeWidth={2.2} />}
                {state === "current" && <Spinner size={14} />}
                {state === "waiting" && index + 1}
              </span>
              {stage.label}
            </li>
          );
        })}
      </ol>
      <p className={`${styles.now} tabular`} aria-live="polite">
        {current ? (
          <>
            Loading {current.label.toLowerCase()} · {current.source}
            <Elapsed key={current.id} />
          </>
        ) : (
          `${failed ? `${failed} of ${stages.length} sources unavailable. ` : ""}Data from ${[...new Set(stages.map((stage) => stage.source))].join("; ")}`
        )}
      </p>
    </div>
  );
}
