import type { CSSProperties } from "react";
import styles from "./Owl.module.css";

export type OwlShape = "round" | "block" | "stamp" | "pixel";
export type OwlLook = { shape: OwlShape; body: string; wink?: boolean };

const INK = "#17181A";

/** The pixel owl, row by row: B body, W eye white, P pupil, K ink, dot for nothing. */
const PIXEL_OWL = [".B........B.", ".BB......BB.", "BBBBBBBBBBBB", "BWWWBBBBWWWB", "BWPWBBBBWPWB", "BWWWBBBBWWWB", "BBBBBBBKBBBB", "BBBBKBKBBBBB", "BBBBBKBBBBBB", "BBBBBBBBBBBB", ".BBBBBBBBBB.", "..B......B.."];
/** The pixel owl's eyes, drawn shut in ink for a blink. */
const PIXEL_LIDS = [1, 2, 3, 8, 9, 10];

/** Sol in brand green and friends in other solid colours; every one keeps the tufts, two round eyes and check-mark beak. */
export const CAST: OwlLook[] = [
  { shape: "round", body: "#4BCC00" },
  { shape: "block", body: "#FFD23F" },
  { shape: "round", body: "#FF6B4A", wink: true },
  { shape: "stamp", body: "#8FD3FF" },
  { shape: "pixel", body: "#4BCC00" },
  { shape: "block", body: "#B9A6FF", wink: true },
  { shape: "round", body: "#FFF3D1" },
  { shape: "stamp", body: "#FF6B4A" },
  { shape: "block", body: "#4BCC00" },
  { shape: "pixel", body: "#FFD23F" },
  { shape: "round", body: "#8FD3FF", wink: true },
  { shape: "stamp", body: "#FFD23F" },
  { shape: "round", body: "#B9A6FF" },
  { shape: "block", body: "#FF6B4A" },
  { shape: "pixel", body: "#8FD3FF" },
  { shape: "round", body: "#4BCC00", wink: true },
];

/** `beat` staggers the blinks of owls shown together, so they never blink in step. */
export function Owl({ look, beat = 0 }: { look: OwlLook; beat?: number }) {
  const timing = { "--blink": `${4 + (beat % 3)}s`, "--blink-delay": `${((beat * 0.73) % 4).toFixed(2)}s` } as CSSProperties;
  const className = `${styles.owl} ${look.wink ? styles.wink : ""}`;

  if (look.shape === "pixel") {
    const cell = (x: number, y: number) => ({ x: x * 8 + 2, y: y * 8 + 2, width: 8.4, height: 8.4 });
    return (
      <svg className={`${className} ${styles.pixel}`} style={timing} viewBox="0 0 100 100" data-gaze aria-hidden="true">
        {PIXEL_OWL.flatMap((row, y) =>
          [...row].map((mark, x) => {
            if (mark === "B") return <rect key={`${x}-${y}`} {...cell(x, y)} fill={look.body} />;
            if (mark === "K") return <rect key={`${x}-${y}`} {...cell(x, y)} fill={INK} />;
            if (mark === "W") return <rect key={`${x}-${y}`} className={styles.open} {...cell(x, y)} fill="#FFFFFF" />;
            if (mark === "P") return <rect key={`${x}-${y}`} className={`${styles.open} ${styles.pupil}`} {...cell(x, y)} fill={INK} />;
            return null;
          }),
        )}
        {PIXEL_LIDS.map((x) => (
          <rect key={`lid-${x}`} className={styles.shut} {...cell(x, 4)} fill={INK} />
        ))}
      </svg>
    );
  }

  const eye = (cx: number) => (
    <g className={styles.eye}>
      <circle cx={cx} cy="47" r="15" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
      <circle className={styles.pupil} cx={cx} cy="47" r="6.5" fill={INK} />
    </g>
  );
  const tufts = <path d="M17 27 L24 7 L37 21 Z M83 27 L76 7 L63 21 Z" fill={look.body} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />;
  return (
    <svg className={className} style={timing} viewBox="0 0 100 100" data-gaze aria-hidden="true">
      {look.shape === "round" && (
        <>
          {tufts}
          <circle cx="50" cy="55" r="41" fill={look.body} stroke={INK} strokeWidth="3.5" />
        </>
      )}
      {look.shape === "block" && (
        <>
          {tufts}
          <rect x="8" y="16" width="84" height="78" rx="16" fill={look.body} stroke={INK} strokeWidth="3.5" />
        </>
      )}
      {look.shape === "stamp" && <Stamp body={look.body} />}
      {eye(34)}
      {eye(66)}
      <path className={styles.beak} d="M41 70 L49 78 L62 63" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A postage stamp: a square body with punched holes round its edge, in the page colour, and a dashed inner frame. */
function Stamp({ body }: { body: string }) {
  const holes = Array.from({ length: 9 }, (_, index) => 8 + index * 10.5).flatMap((t) => [
    [t, 8],
    [t, 92],
    [8, t],
    [92, t],
  ]);
  return (
    <>
      <rect x="8" y="8" width="84" height="84" fill={body} />
      {/* Corner holes are listed twice, once for each edge they sit on, so the index keys them. */}
      {holes.map(([cx, cy], index) => (
        <circle key={index} className={styles.hole} cx={cx} cy={cy} r="3.6" />
      ))}
      <rect x="16" y="16" width="68" height="68" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="3 3" />
    </>
  );
}
