"use client";

import type { ReactNode } from "react";
import type { Tone } from "@/lib/tone";
import styles from "./Lab.module.css";
import shared from "./Playground.module.css";

/** The playground: what to do, then everything you can change in a row, then what happens below it. The outer box is
measured, so the layout follows the room the lesson leaves it, not the screen's width. */
export function Lab({ intro, controls, result }: { intro: string; controls: ReactNode; result: ReactNode }) {
  return (
    <div className={styles.labRoom}>
      <p className={shared.intro}>{intro}</p>
      <div className={styles.lab}>
        <div className={styles.controls}>{controls}</div>
        <div className={styles.result} aria-live="polite">
          {result}
        </div>
      </div>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className={styles.slider}>
      <span className={styles.sliderHead}>
        {label}
        <strong className="tabular">{display}</strong>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export function Segment<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className={styles.segmentRow}>
      <span className={styles.segmentLabel}>{label}</span>
      <div className={styles.segment} role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={option.value === value}
            className={option.value === value ? `${styles.segmentOption} ${styles.segmentOn}` : styles.segmentOption}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={styles.toggle} onClick={() => onChange(!on)}>
      <span className={on ? `${styles.switch} ${styles.switchOn}` : styles.switch} />
      {label}
    </button>
  );
}

const TONE_CLASS: Record<Tone, string> = { brand: styles.brand, good: styles.good, warn: styles.warn, bad: styles.bad, neutral: styles.neutral };

/** The headline result: a small label, a big figure and the sentence that explains it, with the bars or list that show
how it was reached beside them. */
export function Readout({ label, value, tone = "neutral", say, children }: { label: string; value: string; tone?: Tone; say: ReactNode; children?: ReactNode }) {
  return (
    <div className={children ? `${styles.readout} ${styles.readoutWide}` : styles.readout}>
      <div className={styles.readMain}>
        <span className={styles.readLabel}>{label}</span>
        <strong className={`${styles.readValue} ${TONE_CLASS[tone]} tabular`}>{value}</strong>
        <p className={shared.say}>{say}</p>
      </div>
      {children && <div className={styles.readDetail}>{children}</div>}
    </div>
  );
}

/** A zone bar with a marker at `share` (0 to 1); zones run worst to best, left to right. */
export function Meter({ share, zones, labels }: { share: number; zones: { width: number; tone: Tone }[]; labels?: string[] }) {
  return (
    <div className={styles.meter}>
      <span className={styles.zones}>
        {zones.map((zone, index) => (
          <span key={index} className={TONE_CLASS[zone.tone]} style={{ width: `${zone.width}%` }} />
        ))}
        <span className={styles.marker} style={{ left: `${Math.min(1, Math.max(0, share)) * 100}%` }} />
      </span>
      {labels && (
        <span className={styles.zoneLabels}>
          {labels.map((label, index) => (
            <span key={label} style={{ width: `${zones[index]?.width ?? 0}%` }}>
              {label}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}

/** Two bars side by side for "this against that". */
export function Compare({ items }: { items: { label: string; value: number; display: string; tone?: Tone }[] }) {
  const top = Math.max(...items.map((item) => Math.abs(item.value)), 1);
  return (
    <div className={styles.compare}>
      {items.map((item) => (
        <div key={item.label} className={styles.compareRow}>
          <span className={styles.compareLabel}>{item.label}</span>
          <span className={styles.compareTrack}>
            <span className={`${styles.compareFill} ${TONE_CLASS[item.tone ?? "neutral"]}`} style={{ width: `${Math.max(2, (Math.abs(item.value) / top) * 100)}%` }} />
          </span>
          <span className={`${styles.compareValue} tabular`}>{item.display}</span>
        </div>
      ))}
    </div>
  );
}
