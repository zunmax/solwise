"use client";

import { useState, type PointerEvent } from "react";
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

/** A price line drawn in a stretched SVG; the marker and tooltip are HTML placed by percentage. */
export function LineChart({ points, ticks, description, unit }: Props) {
  const formatValue = (value: number) => (unit ? formatRatio(value, unit) : formatPrice(value));
  const [active, setActive] = useState(points.length - 1);
  const low = ticks[0].value;
  const high = ticks[ticks.length - 1].value;
  const first = points[0].time;
  const span = Math.max(1, points[points.length - 1].time - first);
  const x = (point: Point) => ((point.time - first) / span) * 100;
  const y = (value: number) => ((value - low) / (high - low)) * 100;

  const line = points.map((point) => `${(x(point) / 100) * VIEW_WIDTH},${VIEW_HEIGHT - (y(point.value) / 100) * VIEW_HEIGHT}`);
  const area = `0,${VIEW_HEIGHT} ${line.join(" ")} ${VIEW_WIDTH},${VIEW_HEIGHT}`;
  const dateLabels = [0, 0.25, 0.5, 0.75, 1].map((share) => points[Math.round(share * (points.length - 1))]);

  const activePoint = points[active];
  const left = x(activePoint);
  const align = left < 18 ? styles.alignStart : left > 82 ? styles.alignEnd : "";

  function pick(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const time = first + ((event.clientX - box.left) / box.width) * span;
    let nearest = 0;
    for (let index = 1; index < points.length; index++) {
      if (Math.abs(points[index].time - time) < Math.abs(points[nearest].time - time)) nearest = index;
    }
    setActive(nearest);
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
      <div
        className={styles.plot}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setActive(points.length - 1)}
      >
        {ticks.map((tick) => (
          <span key={tick.value} className={styles.grid} style={{ bottom: `${y(tick.value)}%` }} />
        ))}
        <svg className={styles.svg} viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none">
          <polygon className={styles.area} points={area} />
          <polyline className={styles.line} points={line.join(" ")} />
        </svg>
        <span className={styles.crosshair} style={{ left: `${left}%` }} />
        <span className={styles.marker} style={{ left: `${left}%`, bottom: `${y(activePoint.value)}%` }} />
        <div className={`${styles.tooltip} ${align}`} style={{ left: `${left}%` }} role="status">
          <strong className="tabular">{formatValue(activePoint.value)}</strong>
          <span>{timeFormat.format(activePoint.time)}</span>
        </div>
      </div>
      <div className={styles.labels} aria-hidden="true">
        {dateLabels.map((point) => (
          <span key={point.time}>{dateFormat.format(point.time)}</span>
        ))}
      </div>
    </figure>
  );
}
