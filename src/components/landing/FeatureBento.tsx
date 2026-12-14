import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/icons/Icon";
import type { Feature } from "./content";
import styles from "./Landing.module.css";

type Entrance = "wipe-left" | "wipe-right" | "tip" | "slide-left" | "slide-right";
type Drawing = "yield" | "token" | "mood" | "funding";

/**
 * The bento's rows on a 12-column grid, in reading order: the main tools get the wide tiles and a drawing. Each tile
 * enters its own way; `position` is its place in its row, which staggers the row. */
const LAYOUT: { id: string; span: number; enter: Entrance; position: number; drawing?: Drawing }[] = [
  { id: "yield", span: 7, enter: "wipe-left", position: 0, drawing: "yield" },
  { id: "token", span: 5, enter: "tip", position: 1, drawing: "token" },
  { id: "weigh", span: 4, enter: "slide-left", position: 0 },
  { id: "grow", span: 4, enter: "tip", position: 1 },
  { id: "lp", span: 4, enter: "slide-right", position: 2 },
  { id: "mood", span: 5, enter: "tip", position: 0, drawing: "mood" },
  { id: "funding", span: 7, enter: "wipe-right", position: 1, drawing: "funding" },
  { id: "stable", span: 4, enter: "slide-left", position: 0 },
  { id: "wallet", span: 4, enter: "tip", position: 1 },
  { id: "loans", span: 4, enter: "slide-right", position: 2 },
];

/** The safety score's five parts and their weights, from src/lib/safety.ts, as the token tile's ring. */
const SAFETY_WEIGHTS = [30, 25, 20, 15, 10];

export function FeatureBento({ features }: { features: Feature[] }) {
  const byId = Object.fromEntries(features.map((feature) => [feature.id, feature]));
  return (
    <ul className={styles.bento}>
      {LAYOUT.map((tile) => {
        const feature = byId[tile.id];
        return (
          <li
            key={tile.id}
            className={`${styles.tile} ${tile.drawing ? styles.tileWide : ""}`}
            data-reveal
            data-enter={tile.enter}
            style={{ "--span": tile.span, "--index": tile.position } as CSSProperties}
          >
            <Link href={feature.href}>
              <span className={styles.tileHead}>
                <span className={styles.featureIcon}>
                  <Icon name={feature.icon} size={22} />
                </span>
                <Icon name="ArrowRight" size={18} className={styles.tileArrow} />
              </span>
              {tile.drawing && <TileDrawing drawing={tile.drawing} />}
              <b>{feature.name}</b>
              <span>{feature.text}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Small drawings of what each main tool shows, from flat shapes only. They play once their tile has landed. */
function TileDrawing({ drawing }: { drawing: Drawing }) {
  if (drawing === "yield") {
    /** Options ranked by yield, each with its safety band below it. */
    const bars = [
      { height: 92, tone: "good" },
      { height: 78, tone: "warn" },
      { height: 66, tone: "good" },
      { height: 54, tone: "good" },
      { height: 42, tone: "bad" },
      { height: 31, tone: "good" },
    ];
    return (
      <span className={`${styles.drawingBox} ${styles.rankBars}`} aria-hidden="true">
        {bars.map((bar, index) => (
          <span key={index} style={{ "--height": `${bar.height}%`, "--bar": index } as CSSProperties}>
            <i />
            <em className={styles[bar.tone]} />
          </span>
        ))}
      </span>
    );
  }
  if (drawing === "token") {
    const circumference = 2 * Math.PI * 34;
    const gap = 4;
    const arcs = SAFETY_WEIGHTS.map((weight, index) => ({
      weight,
      length: (weight / 100) * circumference - gap,
      start: (SAFETY_WEIGHTS.slice(0, index).reduce((sum, before) => sum + before, 0) / 100) * circumference,
    }));
    return (
      <span className={`${styles.drawingBox} ${styles.ring}`} aria-hidden="true">
        <svg viewBox="0 0 88 88">
          {arcs.map((arc, index) => (
            <circle key={arc.weight} cx="44" cy="44" r="34" style={{ "--arc": arc.length, "--start": -arc.start, "--bar": index } as CSSProperties} />
          ))}
        </svg>
      </span>
    );
  }
  if (drawing === "mood") {
    /** A dial from fear to greed, with its needle. */
    return (
      <span className={`${styles.drawingBox} ${styles.dial}`} aria-hidden="true">
        <svg viewBox="0 0 120 68">
          <path className={styles.bad} d="M10 62 A50 50 0 0 1 24.6 26.6" />
          <path className={styles.warn} d="M27.5 23.9 A50 50 0 0 1 56 12.2" />
          <path className={styles.calm} d="M64 12.2 A50 50 0 0 1 92.5 23.9" />
          <path className={styles.good} d="M95.4 26.6 A50 50 0 0 1 110 62" />
          <g className={styles.dialNeedle}>
            <line x1="60" y1="62" x2="60" y2="22" />
            <circle cx="60" cy="62" r="5" />
          </g>
        </svg>
      </span>
    );
  }
  /** Funding each 8-hour period: above the line when longs pay, below when shorts pay. */
  const periods = [34, 22, -14, 40, 28, -26, 18, 46, 30];
  return (
    <span className={`${styles.drawingBox} ${styles.fundingBars}`} aria-hidden="true">
      {periods.map((value, index) => (
        <span key={index} className={value < 0 ? styles.below : undefined} style={{ "--size": `${Math.abs(value)}%`, "--bar": index } as CSSProperties}>
          <i />
        </span>
      ))}
    </span>
  );
}
