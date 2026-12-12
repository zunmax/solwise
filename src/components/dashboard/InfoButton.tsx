"use client";

import { Cancel01Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./InfoButton.module.css";

/** What a panel or card shows, how its numbers are worked out, and where the data comes from. */
export type Info = { about: string; method?: string; data: string };

/** Opens below the header it sits in; the header must be `position: relative`. Closes on Escape or a click outside. */
export function InfoButton({ title, info }: { title: string; info: Info }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <span ref={wrapper} className={styles.wrapper}>
      <button
        type="button"
        className={open ? `${styles.button} ${styles.open}` : styles.button}
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`About ${title}`}
      >
        <HugeiconsIcon icon={InformationCircleIcon} size={18} strokeWidth={1.8} />
      </button>
      {open && (
        <span id={id} role="dialog" aria-label={`About ${title}`} className={styles.popover}>
          <span className={styles.head}>
            <strong>{title}</strong>
            <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="Close">
              <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
            </button>
          </span>
          <span className={styles.text}>{info.about}</span>
          {info.method && (
            <span className={styles.text}>
              <span className={styles.label}>How it is worked out</span>
              {info.method}
            </span>
          )}
          <span className={styles.text}>
            <span className={styles.label}>Data</span>
            {info.data}
          </span>
        </span>
      )}
    </span>
  );
}
