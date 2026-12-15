"use client";

import { Popover } from "@base-ui/react/popover";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { useStages, type Stage } from "./Stages";
import { StatusMark, type MarkState } from "./StatusMark";
import styles from "./StageTrace.module.css";

/**
 * The page's sources, with sources from one provider grouped: "CoinGecko markets and prices; Solana mint accounts". A
 * source with a comma is a list of providers and stays as it is. */
function creditLine(stages: Stage[]): string {
  const groups = new Map<string, string[]>();
  for (const { source } of stages) {
    const match = source.includes(",") ? null : /^(\S+) (.+)$/.exec(source);
    const [provider, detail] = match ? [match[1], match[2]] : [source, ""];
    const details = groups.get(provider) ?? [];
    if (detail && !details.includes(detail)) details.push(detail);
    groups.set(provider, details);
  }
  return [...groups]
    .map(([provider, details]) =>
      details.length ? `${provider} ${details.length > 1 ? `${details.slice(0, -1).join(", ")} and ${details.at(-1)}` : details[0]}` : provider,
    )
    .join("; ");
}

const seconds = (value: number) => `${value.toFixed(1)}s`;

/**
 * The time since loading began, written straight into its text every 100 ms. A React update that often would keep
 * interrupting React's idle-priority hydration of large streamed blocks, so their loads would never report done. */
function RunningSeconds({ startedAt }: { startedAt: number }) {
  const text = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    /** Held here because React empties the ref on unmount before this effect's cleanup stops the timer. */
    const element = text.current!;
    const tick = () => {
      element.textContent = ` · ${seconds(Math.max(0, (performance.now() - startedAt) / 1000))}`;
    };
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [startedAt]);

  return <span ref={text} />;
}

/**
 * Below this, a load arrived with the page itself, as after a link inside the app, where the wait happened before the
 * page appeared; a time of 0.0s would be misleading, so none is shown. */
const ARRIVED_WITH_PAGE_SECONDS = 0.1;

/**
 * One line beside the page title that follows the page's data loads: a running count while loading, the total time once
 * loaded, and the failures when a source does not answer. It opens a list of every load with its time and the sources
 * used, and opens by itself when a load fails. */
export function StageTrace() {
  const context = useStages();
  const [open, setOpen] = useState(false);
  const [openedForFailures, setOpenedForFailures] = useState("");

  const stages = context?.stages ?? [];
  const outcomes = context?.outcomes ?? {};
  const failed = stages.filter((stage) => outcomes[stage.id] === "failed");
  const settled = stages.filter((stage) => outcomes[stage.id]).length;
  const loading = settled < stages.length;

  /** A new failure opens the list once; closing it is then up to the reader. */
  const failureKey = failed.map((stage) => stage.id).join(",");
  if (failureKey && failureKey !== openedForFailures) {
    setOpenedForFailures(failureKey);
    setOpen(true);
  }

  if (!context || !stages.length) return null;
  const { seconds: times, startedAt, retry, retrying } = context;
  const current = stages.find((stage) => !outcomes[stage.id]);
  const total = Math.max(0, ...Object.values(times));
  const state: MarkState = loading ? "run" : failed.length ? "failed" : "done";
  const count = `${stages.length} ${stages.length === 1 ? "source" : "sources"}`;
  const summary = loading
    ? `Loading ${count}`
    : failed.length
      ? `${failed.length} of ${count} unavailable`
      : total < ARRIVED_WITH_PAGE_SECONDS
        ? `Loaded · ${count}`
        : `Loaded in ${seconds(total)} · ${count}`;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={state === "done" ? styles.line : `${styles.line} ${styles[state]}`}>
        <StatusMark state={state} />
        <span className={`${styles.summary} tabular`}>
          {summary}
          {loading && <RunningSeconds startedAt={startedAt} />}
        </span>
        <Icon name="ChevronDown" size={14} className={styles.chevron} />
      </Popover.Trigger>
      {/** Screen readers hear the start and the outcome, not every tick of the timer. */}
      <span className="sr-only" role="status">
        {summary}
      </span>
      <Popover.Portal>
        <Popover.Positioner className={styles.positioner} side="bottom" align="end" sideOffset={6}>
          <Popover.Popup className={styles.popup}>
            <Popover.Title className="sr-only">Data loads</Popover.Title>
            <ul className={styles.list}>
              {stages.map((stage) => {
                const outcome = outcomes[stage.id];
                const mark: MarkState = outcome ?? (stage === current ? "run" : "wait");
                return (
                  <li key={stage.id} className={outcome === "failed" ? `${styles.row} ${styles.rowFailed}` : styles.row}>
                    <StatusMark state={mark} />
                    <span className={styles.label}>
                      {stage.label}
                      <span className={styles.source}>{stage.source}</span>
                    </span>
                    {outcome === "failed" ? (
                      <button type="button" className={styles.retry} onClick={retry} disabled={retrying}>
                        {retrying ? "Retrying" : "Retry"}
                      </button>
                    ) : (
                      <span className={`${styles.time} tabular`}>{outcome
                          ? (times[stage.id] ?? 0) < ARRIVED_WITH_PAGE_SECONDS
                            ? "Done"
                            : seconds(times[stage.id])
                          : stage === current
                            ? "Loading"
                            : ""}</span>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className={styles.credit}>Used: {creditLine(stages)}</p>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
