import { Icon, type IconName } from "@/components/icons/Icon";
import type { Picture } from "@/lib/learn/types";
import type { Tone } from "@/lib/tone";
import styles from "./LessonPicture.module.css";

const TONE_COLOR: Record<Tone, string> = {
  brand: "var(--brand)",
  good: "var(--good-fill)",
  warn: "var(--warn-fill)",
  bad: "var(--bad-fill)",
  neutral: "var(--line-strong)",
};

const COIN_STEP = 9;

function coinStack(x: number, base: number, count: number, extra: number) {
  return [
    ...Array.from({ length: count }, (_, index) => (
      <ellipse key={`c${index}`} cx={x} cy={base - index * COIN_STEP} rx={20} ry={7} fill="var(--coin)" stroke="var(--coin-edge)" strokeWidth={2} />
    )),
    ...Array.from({ length: extra }, (_, index) => (
      <ellipse key={`e${index}`} cx={x} cy={base - (count + index) * COIN_STEP} rx={20} ry={7} fill="var(--brand)" stroke="var(--brand-strong)" strokeWidth={2} />
    )),
  ];
}

/** Zone widths in percent, worst first: one per loan-health label, not to scale, and the Fear & Greed bands exactly. */
const ZONES: Record<"health" | "mood", { width: number; tone: Tone }[]> = {
  health: [
    { width: 35, tone: "bad" },
    { width: 10, tone: "warn" },
    { width: 30, tone: "brand" },
    { width: 25, tone: "good" },
  ],
  mood: [
    { width: 30, tone: "bad" },
    { width: 15, tone: "warn" },
    { width: 10, tone: "neutral" },
    { width: 15, tone: "brand" },
    { width: 30, tone: "good" },
  ],
};

/** A comic panel's drawing: flat shapes and short labels, chosen by the lesson data. Decorative; the panel's words carry the meaning. */
export function LessonPicture({ picture }: { picture: Picture }) {
  return (
    <div className={styles.picture} aria-hidden="true">
      <Drawing picture={picture} />
    </div>
  );
}

function Drawing({ picture }: { picture: Picture }) {
  switch (picture.kind) {
    case "coins": {
      const extra = !picture.loss && picture.from !== picture.to ? 1 : 0;
      return (
        <svg viewBox="0 0 220 124" className={styles.svg}>
          {coinStack(45, 92, 5, 0)}
          <text x={45} y={116} className={styles.svgLabel} textAnchor="middle">
            {picture.from}
          </text>
          <text x={110} y={50} className={styles.svgNote} textAnchor="middle">
            {picture.note}
          </text>
          <path d="M82 64H134" stroke="var(--text-muted)" strokeWidth={3} strokeLinecap="round" />
          <path d="M126 57L134 64L126 71" fill="none" stroke="var(--text-muted)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          {coinStack(175, 92, picture.loss ? 4 : 5, extra)}
          <text x={175} y={116} className={picture.loss ? `${styles.svgLabel} ${styles.svgBad}` : styles.svgLabel} textAnchor="middle">
            {picture.to}
          </text>
        </svg>
      );
    }
    case "grid":
      return (
        <div className={styles.gridWrap}>
          <svg viewBox="0 0 92 92" className={styles.grid}>
            {Array.from({ length: 100 }, (_, index) => (
              <rect
                key={index}
                x={(index % 10) * 9 + 1}
                y={Math.floor(index / 10) * 9 + 1}
                width={7}
                height={7}
                rx={1.5}
                fill={index < picture.count ? "var(--brand)" : "var(--line-strong)"}
              />
            ))}
          </svg>
          <span className={styles.caption}>{picture.caption}</span>
        </div>
      );
    case "bars":
      return (
        <div className={styles.bars}>
          {picture.items.map((item) => (
            <div key={item.label} className={styles.bar}>
              <span className={styles.barValue}>{item.value}</span>
              <span className={styles.barTrack}>
                <span className={styles.barFill} style={{ height: `${Math.max(6, item.share * 100)}%`, background: TONE_COLOR[item.tone ?? "neutral"] }} />
              </span>
              <span className={styles.barLabel}>{item.label}</span>
            </div>
          ))}
        </div>
      );
    case "dots":
      return (
        <svg viewBox="0 0 220 124" className={styles.svg}>
          <text x={110} y={22} className={styles.svgNote} textAnchor="middle">
            Each day jumps
          </text>
          <path d="M18 78H202" stroke="var(--brand)" strokeWidth={3} strokeDasharray="7 6" />
          {[
            [26, 54],
            [56, 92],
            [86, 62],
            [116, 86],
            [146, 50],
            [176, 90],
            [200, 72],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r={7} fill="var(--warn-fill)" />
          ))}
          <text x={110} y={116} className={styles.svgLabel} textAnchor="middle">
            {picture.caption}
          </text>
        </svg>
      );
    case "meter":
      return (
        <div className={styles.meter}>
          <span className={styles.zones}>
            {ZONES[picture.zones].map((zone, index) => (
              <span key={index} style={{ width: `${zone.width}%`, background: TONE_COLOR[zone.tone] }} />
            ))}
            <span className={styles.marker} style={{ left: `${picture.share * 100}%` }} />
          </span>
          <span className={styles.caption}>{picture.caption}</span>
        </div>
      );
    case "pair":
      return (
        <div className={styles.pair}>
          <Tile icon={picture.left.icon} label={picture.left.label} tone={picture.left.tone} />
          <span className={styles.link}>
            {picture.link}
            <Icon name="ChevronRight" size={16} />
          </span>
          <Tile icon={picture.right.icon} label={picture.right.label} tone={picture.right.tone} />
        </div>
      );
    case "symbol":
      return <Tile icon={picture.icon} label={picture.label} tone={picture.tone} large />;
    case "slice":
      return (
        <svg viewBox="0 0 220 124" className={styles.svg}>
          <path d="M92 64L92 22A42 42 0 1 0 128.4 43Z" fill="var(--coin)" stroke="var(--coin-edge)" strokeWidth={2} />
          <path d="M150 54L150 12A42 42 0 0 1 186.4 33Z" fill="var(--warn-fill)" />
          <text x={92} y={120} className={styles.svgLabel} textAnchor="middle">
            {picture.main}
          </text>
          <text x={168} y={74} className={styles.svgNote} textAnchor="middle">
            {picture.cut}
          </text>
        </svg>
      );
    case "range":
      return (
        <svg viewBox="0 0 220 124" className={styles.svg}>
          <rect x={70} y={22} width={80} height={60} rx={6} fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth={2} strokeDasharray="6 4" />
          <path d="M14 52H206" stroke="var(--line-strong)" strokeWidth={3} strokeLinecap="round" />
          <circle cx={picture.inside ? 110 : 186} cy={52} r={10} fill={picture.inside ? "var(--brand)" : "var(--bad-fill)"} />
          <text x={110} y={110} className={styles.svgLabel} textAnchor="middle">
            {picture.caption}
          </text>
        </svg>
      );
  }
}

function Tile({ icon, label, tone, large = false }: { icon: IconName; label: string; tone?: Tone; large?: boolean }) {
  return (
    <span className={large ? `${styles.tile} ${styles.large}` : styles.tile}>
      <span className={styles.tileIcon} style={tone ? { color: TONE_COLOR[tone], background: `color-mix(in srgb, ${TONE_COLOR[tone]} 14%, var(--card))` } : undefined}>
        <Icon name={icon} size={large ? 34 : 24} />
      </span>
      <span className={styles.tileLabel}>{label}</span>
    </span>
  );
}
