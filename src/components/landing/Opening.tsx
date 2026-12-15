import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { FEATURES } from "./content";
import styles from "./Landing.module.css";

/** The tools the opening names in turn, by feature id. */
const OPENING_TOOLS = ["yield", "lp", "funding"];
/** When the first mark shows and how far apart the marks start, in ms. Each one fades in, holds and fades out in 720ms. */
const FIRST_MS = 80;
const STEP_MS = 480;
/** How long Sol stays on its own before the card slides away, in ms. */
const LAST_HOLD_MS = 500;

const startAt = (index: number) => ({ "--at": `${FIRST_MS + index * STEP_MS}ms` }) as CSSProperties;

/**
 * The card that covers the landing page as it first appears: Solwise's name, then three of its tools one after another,
 * then Sol, before it slides up off the screen. It is CSS only, so it plays before any script loads; SmoothScroll holds
 * scrolling until it has gone. */
export function Opening({ owl }: { owl: ReactNode }) {
  const tools = OPENING_TOOLS.map((id) => FEATURES.find((feature) => feature.id === id)!);
  const last = tools.length + 1;
  return (
    <div className={styles.opening} style={{ "--exit-at": `${FIRST_MS + last * STEP_MS + LAST_HOLD_MS}ms` } as CSSProperties} data-opening aria-hidden="true">
      <div className={styles.openingPanel}>
        <div className={styles.openingStack}>
          <span className={styles.openingMark} style={startAt(0)}>
            <span className={styles.openingName}>solwise</span>
          </span>
          {tools.map((tool, index) => (
            <span key={tool.id} className={styles.openingMark} style={startAt(index + 1)}>
              <Icon name={tool.icon} size={52} />
              <span className={styles.openingName}>{tool.name}</span>
            </span>
          ))}
          <span className={`${styles.openingMark} ${styles.openingHold}`} style={startAt(last)}>
            <span className={styles.openingOwl}>{owl}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
