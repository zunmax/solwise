"use client";

import { useState, type CSSProperties } from "react";
import styles from "./BarChart.module.css";

type Bar = { id: string; label: string; value: number; tooltip: { title: string; lines: string[] } };

/** Bars taller than this share of the chart get their tooltip beside them instead of above. */
const TALL_BAR_PERCENT = 55;

/**
 * Above a short bar, centred; beside a tall bar, on the side with more room. Beside, it is held inside the plot by its
 * widest size (`--tip-max`), so on a narrow phone plot it may cover the bar rather than run off the screen. */
function tooltipPosition(index: number, count: number, heightPercent: number): { className: string; style: CSSProperties } {
  const center = (index + 0.5) / count;
  if (heightPercent > TALL_BAR_PERCENT) {
    const top = `${100 - heightPercent}%`;
    return center > 0.6
      ? { className: styles.besideLeft, style: { left: `max(calc(${(index / count) * 100}% - 8px), var(--tip-max))`, top } }
      : { className: styles.besideRight, style: { left: `min(calc(${((index + 1) / count) * 100}% + 8px), calc(100% - var(--tip-max)))`, top } };
  }
  const className = center < 0.2 ? styles.alignStart : center > 0.8 ? styles.alignEnd : "";
  return { className, style: { left: `${center * 100}%`, bottom: `calc(${heightPercent}% + 12px)` } };
}

type Props = {
  bars: Bar[];
  ticks: { value: number; label: string }[];
  description: string;
  /** Labels every nth bar, counted back from the latest. */
  labelEvery: number;
  /** Grows to fill its panel's height, for a chart sitting beside a taller panel. */
  fill?: boolean;
};

/**
 * A time series of bars, oldest first: the focused bar carries the full gradient finish and the rest a hatched tint. The
 * latest bar is focused at rest. Ticks start at zero, and the last tick is the top of the chart. */
export function BarChart({ bars, ticks, description, labelEvery, fill = false }: Props) {
  const top = ticks[ticks.length - 1].value;
  const latest = bars.length - 1;
  const [active, setActive] = useState(latest);
  const activeBar = bars[active];
  const activeHeight = (activeBar.value / top) * 100;
  const tooltipPlace = tooltipPosition(active, bars.length, activeHeight);

  return (
    <figure className={fill ? `${styles.chart} ${styles.grow}` : styles.chart} aria-label={description}>
      <div className={styles.axis} aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick.value} className="tabular" style={{ bottom: `${(tick.value / top) * 100}%` }}>
            {tick.label}
          </span>
        ))}
      </div>
      <div className={styles.plot} onMouseLeave={() => setActive(latest)}>
        {ticks.map((tick, index) => (
          <span key={tick.value} className={index === 0 ? `${styles.grid} ${styles.base}` : styles.grid} style={{ bottom: `${(tick.value / top) * 100}%` }} />
        ))}
        <div className={styles.bars}>
          {bars.map((bar, index) => (
            <button
              key={bar.id}
              type="button"
              className={index === active ? `${styles.bar} ${styles.active}` : styles.bar}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              aria-label={`${bar.label}: ${bar.tooltip.title}`}
            >
              <span className={styles.fill} style={{ height: `${(bar.value / top) * 100}%` }} />
            </button>
          ))}
        </div>
        <div className={`${styles.tooltip} ${tooltipPlace.className}`} style={tooltipPlace.style} role="status">
          <span className={styles.tipTitle}>{activeBar.label}</span>
          <span className={styles.tipRow}>
            <span className={styles.swatch} aria-hidden="true" />
            <strong className="tabular">{activeBar.tooltip.title}</strong>
          </span>
          {activeBar.tooltip.lines.map((line) => (
            <span key={line} className={styles.tipLine}>
              {line}
            </span>
          ))}
        </div>
      </div>
      <div className={styles.labels} aria-hidden="true">
        {bars.map((bar, index) => (
          <span key={bar.id} className={[(latest - index) % labelEvery ? styles.unlabeled : "", index === active ? styles.labelActive : ""].join(" ")}>
            {bar.label}
          </span>
        ))}
      </div>
    </figure>
  );
}
