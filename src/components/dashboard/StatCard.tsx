import { Icon, type IconName } from "@/components/icons/Icon";
import { Term } from "@/components/learn/Term";
import type { TermId } from "@/lib/learn/terms";
import { Badge, type Tone } from "./Badge";
import { DeltaChip } from "./DeltaChip";
import { InfoButton, type Info } from "./InfoButton";
import styles from "./StatCard.module.css";

/** Tick marks in the meter: about Loopo's 3px spacing on a desktop card, and each tick is under 2% of the whole. */
const METER_TICKS = 64;

type Props = {
  icon: IconName;
  title: string;
  note: string;
  badge?: { label: string; tone: Tone };
  /** A percent change, shown as a delta chip before the note. */
  delta?: number;
  metrics: { value: string; label: string }[];
  /** A share from 0 to 1 drawn as a row of ticks, for a figure that is part of a whole or a score out of 100. */
  meter?: { share: number; label: string };
  /** Explains the numbers behind an info button next to the title. */
  info?: Info;
  /** Shown when there are no metrics, saying why. */
  empty?: string;
  /** Learning mode explains the title with this term. */
  term?: TermId;
  /** Names the card as a step of the page's guided tour. */
  tour?: string;
};

export function StatCard({ icon, title, note, badge, delta, metrics, meter, info, empty = "No data available yet", term, tour }: Props) {
  const filled = meter ? Math.round(Math.min(1, Math.max(0, meter.share)) * METER_TICKS) : 0;
  return (
    <section className={styles.card} data-tour={tour}>
      <div className={styles.head}>
        <Icon name={icon} size={16} className={styles.icon} />
        <h2 className={styles.title}>{term ? <Term id={term}>{title}</Term> : title}</h2>
        {info && <InfoButton title={title} info={info} icon={icon} />}
      </div>
      {metrics.length ? (
        <div className={styles.well}>
          <dl className={styles.metrics}>
            {metrics.map((metric) => (
              <div key={metric.label} className={styles.metric}>
                <dt className={styles.metricLabel}>{metric.label}</dt>
                <dd className={`${styles.metricValue} tabular`}>{metric.value}</dd>
              </div>
            ))}
          </dl>
          {meter && (
            <span className={styles.meter} role="meter" aria-label={meter.label} aria-valuenow={Math.round(meter.share * 100)} aria-valuemin={0} aria-valuemax={100}>
              {Array.from({ length: METER_TICKS }, (_, index) => (
                <span key={index} className={index < filled ? styles.tickOn : styles.tick} />
              ))}
            </span>
          )}
          <p className={styles.note}>
            {delta !== undefined && <DeltaChip value={delta} />}
            {badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
            <span className={styles.noteText} title={note}>
              {note}
            </span>
          </p>
        </div>
      ) : (
        <div className={`${styles.well} ${styles.empty}`}>
          <p>{empty}</p>
          <p className={styles.note}>
            <span className={styles.noteText} title={note}>
              {note}
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
