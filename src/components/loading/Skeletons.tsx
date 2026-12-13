"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useStages } from "./Stages";
import styles from "./Skeletons.module.css";

/** Boxes shorter than this, such as the Overview market line, get the small inline loader. */
const INLINE_HEIGHT = 60;
/** Ripple order of each cell, from the outside in, and the order the 4 × 4 and 3 × 3 grids light up in. */
const RIPPLE_4 = [3, 2, 2, 3, 2, 1, 1, 2, 2, 1, 1, 2, 3, 2, 2, 3];
const RIPPLE_3 = [2, 1, 2, 1, 0, 1, 2, 1, 2];

/** Seconds since the page's loads began, or since this loader appeared outside a page's steps. */
function useElapsed(startedAt: number | undefined) {
  const [now, setNow] = useState<number | null>(null);
  const [mountedAt] = useState(() => (typeof performance === "undefined" ? 0 : performance.now()));
  useEffect(() => {
    const timer = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(timer);
  }, []);
  return now === null ? 0 : Math.max(0, (now - (startedAt ?? mountedAt)) / 1000);
}

/**
 * What the box is waiting for: its own step when given, else the page's first step still loading, else the page
 * itself when there are no steps. */
function useWaitingFor(stage: string | undefined) {
  const context = useStages();
  const steps = context?.stages ?? [];
  const named = stage ? steps.find((step) => step.id === stage) : undefined;
  const pending = named ?? steps.find((step) => !context?.outcomes[step.id]);
  return {
    label: pending?.label ?? "Loading this page",
    source: pending?.source ?? null,
    startedAt: context?.startedAt,
  };
}

/**
 * The Lattice loader: a grid of cells lit in a ripple, with what is loading, where it comes from and how long it has
 * taken. It has the height of the content it stands for, so nothing jumps when the data arrives. */
export function BlockSkeleton({ height, stage }: { height: number; stage?: string }) {
  const { label, source, startedAt } = useWaitingFor(stage);
  const seconds = useElapsed(startedAt);
  const inline = height < INLINE_HEIGHT;
  return (
    <div className={inline ? `${styles.loader} ${styles.inline}` : styles.loader} style={{ height }} aria-hidden="true">
      <span className={styles.lattice}>
        {(inline ? RIPPLE_3 : RIPPLE_4).map((ring, index) => (
          <i key={index} style={{ "--ring": ring } as CSSProperties} />
        ))}
      </span>
      <span className={styles.caption}>
        <b>{label}</b>
        {source && <small>{source}</small>}
        <span className={`${styles.time} tabular`}>{seconds.toFixed(1)}s</span>
      </span>
    </div>
  );
}

/** Three stat-card loaders in the stat row's grid. */
export function StatsSkeleton({ stage }: { stage?: string }) {
  return (
    <div className={styles.stats}>
      {[0, 1, 2].map((card) => (
        <BlockSkeleton key={card} height={176} stage={stage} />
      ))}
    </div>
  );
}
