"use client";

import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatPrice, formatRatio } from "@/lib/format";
import styles from "./LineChart.module.css";

type Point = { time: number; value: number };
/** Values are USD prices unless `unit` names the token they are quoted in, such as "SOL". */
type Props = { points: Point[]; ticks: { value: number; label: string }[]; description: string; unit?: string };

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 300;
/** UTC keeps the server render and the browser render identical. */
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const timeFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

/**
 * Loopo's line with a highlight band, drawn in a stretched SVG; the marker, band and labels are HTML placed by
 * percentage so they keep their size. At rest a dark pill labels the latest point; on hover a tooltip card follows. */
export function LineChart({ points, ticks, description, unit }: Props) {
  const formatValue = (value: number) => (unit ? formatRatio(value, unit) : formatPrice(value));
  const latest = points.length - 1;
  const [active, setActive] = useState(latest);
  const [hovering, setHovering] = useState(false);
  const fadeId = `fade-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const low = ticks[0].value;
  const high = ticks[ticks.length - 1].value;
  const first = points[0].time;
  const span = Math.max(1, points[latest].time - first);
  const x = (point: Point) => ((point.time - first) / span) * 100;
  const y = (value: number) => ((value - low) / (high - low)) * 100;

  const line = points.map((point) => `${(x(point) / 100) * VIEW_WIDTH},${VIEW_HEIGHT - (y(point.value) / 100) * VIEW_HEIGHT}`);
  const area = `0,${VIEW_HEIGHT} ${line.join(" ")} ${VIEW_WIDTH},${VIEW_HEIGHT}`;
  /** Five dates across the axis, fewer when there are fewer points, so no date shows twice. */
  const dateLabels = [...new Set([0, 0.25, 0.5, 0.75, 1].map((share) => Math.round(share * latest)))].map((index) => points[index]);

  const activePoint = points[active];
  const left = x(activePoint);
  const height = y(activePoint.value);
  /** The 160px tooltip, centred on a point near either side of a phone-width plot, would run off the screen. */
  const align = left < 35 ? styles.alignStart : left > 65 ? styles.alignEnd : "";

  /** Arrow keys step through the points, Home and End jump to the first and latest. */
  function step(event: KeyboardEvent<HTMLDivElement>) {
    const next = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: latest }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(Math.min(latest, Math.max(0, next)));
    setHovering(true);
  }

  function pick(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const time = first + ((event.clientX - box.left) / box.width) * span;
    let nearest = 0;
    for (let index = 1; index < points.length; index++) {
      if (Math.abs(points[index].time - time) < Math.abs(points[nearest].time - time)) nearest = index;
    }
    setActive(nearest);
    setHovering(true);
  }

  return (
    <figure className={styles.chart} aria-label={description}>
      <div className={styles.axis} aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick.value} className="tabular" style={{ bottom: `${y(tick.value)}%` }}>
            {tick.label}
          </span>
        ))}
      </div>
      {/* A finger lifting also leaves the plot, so only a mouse leaving puts the chart back to rest; a touch reading stays. */}
      <div
        className={styles.plot}
        tabIndex={0}
        aria-label={`${description}. Use the arrow keys to read each point.`}
        onKeyDown={step}
        onBlur={() => {
          setActive(latest);
          setHovering(false);
        }}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          setActive(latest);
          setHovering(false);
        }}
      >
        {ticks.map((tick, index) => (
          <span key={tick.value} className={index === 0 ? `${styles.grid} ${styles.base}` : styles.grid} style={{ bottom: `${y(tick.value)}%` }} />
        ))}
        <span className={styles.band} style={{ left: `${left}%`, height: `${height}%` }} />
        <span className={styles.guide} style={{ left: `${left}%`, height: `${height}%` }} />
        <span className={styles.baseTick} style={{ left: `${left}%` }} />
        <svg className={styles.svg} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={fadeId} x1="0" x2="0" y1="0" y2="1">
              <stop className={styles.fadeTop} offset="0" />
              <stop className={styles.fadeBottom} offset="1" />
            </linearGradient>
          </defs>
          <polygon points={area} fill={`url(#${fadeId})`} />
          <polyline className={styles.line} points={line.join(" ")} />
        </svg>
        <span className={styles.marker} style={{ left: `${left}%`, bottom: `${height}%` }} />
        {hovering ? (
          <div className={`${styles.tooltip} ${align}`} style={{ left: `${left}%` }} role="status">
            <span className={styles.tipTitle}>{timeFormat.format(activePoint.time)}</span>
            <span className={styles.tipRow}>
              <span className={styles.swatch} aria-hidden="true" />
              <strong className="tabular">{formatValue(activePoint.value)}</strong>
            </span>
          </div>
        ) : (
          <span className={`${styles.pill} ${align} tabular`} style={{ left: `${left}%`, bottom: `calc(${height}% + 14px)` }} role="status">
            {formatValue(activePoint.value)} · {dateFormat.format(activePoint.time)}
          </span>
        )}
      </div>
      <div className={styles.labels} aria-hidden="true">
        {dateLabels.map((point) => (
          <span key={point.time}>{dateFormat.format(point.time)}</span>
        ))}
      </div>
    </figure>
  );
}
