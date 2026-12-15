"use client";

import { useState } from "react";
import type { PlaygroundSpec } from "@/lib/learn/types";
import shared from "./Playground.module.css";
import styles from "./SpotLab.module.css";

type Props = Omit<Extract<PlaygroundSpec, { kind: "spot" }>, "kind">;

/** A sorting game for ideas with no formula: tap the cards that fit, then check each one with its reason. */
export function SpotLab({ prompt, items }: Props) {
  const [picked, setPicked] = useState<boolean[]>(() => items.map(() => false));
  const [checked, setChecked] = useState(false);
  const right = items.filter((item, index) => item.pick === picked[index]).length;

  return (
    <div className={shared.spot}>
      <p className={shared.intro}>{prompt}</p>
      <div className={styles.spotItems}>
        {items.map((item, index) => {
          const state = checked ? (item.pick === picked[index] ? styles.spotRight : styles.spotWrong) : picked[index] ? styles.spotPicked : "";
          return (
            <button
              key={`${item.label}-${item.detail}`}
              type="button"
              aria-pressed={picked[index]}
              className={`${styles.spotItem} ${state}`}
              disabled={checked}
              onClick={() => setPicked((current) => current.map((value, i) => (i === index ? !value : value)))}
            >
              <b>{item.label}</b>
              <small>{item.detail}</small>
              {checked && <span className={styles.spotWhy}>{item.why}</span>}
            </button>
          );
        })}
      </div>
      <div className={styles.spotBar} aria-live="polite">
        <span>{checked ? `${right} of ${items.length} right.` : `${picked.filter(Boolean).length} picked`}</span>
        <button
          type="button"
          className={`${shared.action} ${checked ? "" : shared.actionMain}`}
          onClick={() => {
            if (checked) setPicked(items.map(() => false));
            setChecked(!checked);
          }}
        >
          {checked ? "Try again" : "Check my picks"}
        </button>
      </div>
    </div>
  );
}
