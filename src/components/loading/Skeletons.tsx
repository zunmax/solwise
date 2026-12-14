"use client";

import type { ReactNode } from "react";
import grid from "@/components/dashboard/PageGrid.module.css";
import { STAT_CARD_HEIGHT } from "./blockHeights";
import { blockSize, type BlockSize } from "./blockSize";
import { useStages } from "./Stages";
import styles from "./Skeletons.module.css";

/** Boxes shorter than this, such as the Overview market line or a goal card's figure, get the small inline owl. */
const INLINE_HEIGHT = 100;

/** A loader shaped by a copy of its content has no height of its own; its owl takes the size of a card-sized box. */
const COVER_HEIGHT = 300;

/** The owl grows with the box it waits in. */
const owlSize = (height: number) => (height < INLINE_HEIGHT ? 22 : height < 200 ? 40 : height < 340 ? 52 : 56);

/** "Dollar yields" reads "dollar yields" inside a sentence, while "SOL / USDC pools" keeps its capitals. */
const inSentence = (label: string) => (/^[A-Z][a-z]/.test(label) ? label[0].toLowerCase() + label.slice(1) : label);

/** What the box is waiting for: its own step when given, else the page's first step still loading, else the page itself. */
function useWaitingFor(stage: string | undefined) {
  const context = useStages();
  const steps = context?.stages ?? [];
  const step = (stage ? steps.find((entry) => entry.id === stage) : undefined) ?? steps.find((entry) => !context?.outcomes[entry.id]);
  return step ? `Looking up ${inSentence(step.label)}` : "Loading this page";
}

/**
 * How the loader gets its size: from a block size, from a block size under a lead of text that needs no data, or from
 * `shape`, a copy of the content without its data, such as a goal card without its figure. */
export type LoaderSize = (BlockSize & { lead?: ReactNode }) | { shape: ReactNode };

function Owl({ size, text }: { size: number; text: string }) {
  return (
    <>
      <svg className={styles.owl} width={size} height={size} viewBox="0 0 88 88">
        <path d="M18 22 L24 10 L32 20 Z M70 22 L64 10 L56 20 Z" fill="currentColor" />
        <g className={styles.eyes}>
          <circle cx="30" cy="40" r="15" fill="none" stroke="currentColor" strokeWidth="6" />
          <circle cx="58" cy="40" r="15" fill="none" stroke="currentColor" strokeWidth="6" />
          <circle className={styles.pupil} cx="30" cy="40" r="6" />
          <circle className={styles.pupil} cx="58" cy="40" r="6" />
        </g>
        <path d="M37 62 L44 70 L56 56" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={styles.say}>{text}</span>
    </>
  );
}

/**
 * Owl watch: the Solwise owl looks around and blinks while the line says what it is looking up. The loader covers the
 * whole block and keeps the size its content will have, so nothing jumps when the data arrives. */
export function BlockSkeleton({ stage, ...size }: LoaderSize & { stage?: string }) {
  const text = useWaitingFor(stage);
  if ("shape" in size || size.lead !== undefined) {
    /** The hidden copy lays out exactly like the content, and the owl covers it. */
    const sizing = "shape" in size ? null : blockSize(size);
    return (
      <div className={styles.covered} aria-hidden="true">
        <div className={styles.shape}>
          {"shape" in size ? (
            size.shape
          ) : (
            <>
              <div>{size.lead}</div>
              <div className={sizing!.className} style={sizing!.style} />
            </>
          )}
        </div>
        <div className={`${styles.loader} ${styles.cover}`}>
          <Owl size={owlSize("shape" in size ? COVER_HEIGHT : size.height)} text={text} />
        </div>
      </div>
    );
  }
  const sizing = blockSize(size);
  const inline = size.height < INLINE_HEIGHT;
  return (
    <div className={`${styles.loader} ${inline ? styles.inline : ""} ${sizing.className}`} style={sizing.style} aria-hidden="true">
      <Owl size={owlSize(size.height)} text={text} />
    </div>
  );
}

/**
 * A page's planner sentence while the page loads. The wrapper keeps the loader at the sentence's height: placed bare in
 * the page column, it would take the column's spare height, and the page would jump up when it loads. */
export function SentenceSkeleton({ sentence }: { sentence: ReactNode }) {
  return (
    <div>
      <BlockSkeleton shape={sentence} />
    </div>
  );
}

/** Three stat-card loaders in the stat row's grid, each the height of a stat card. */
export function StatsSkeleton({ stage }: { stage?: string }) {
  return (
    <div className={grid.stats}>
      {[0, 1, 2].map((card) => (
        <BlockSkeleton key={card} height={STAT_CARD_HEIGHT} stage={stage} />
      ))}
    </div>
  );
}
