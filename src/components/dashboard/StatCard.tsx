import { Icon, type IconName } from "@/components/icons/Icon";
import { Term } from "@/components/learn/Term";
import { changeDirection, formatPercent } from "@/lib/format";
import type { TermId } from "@/lib/learn/terms";
import type { Tone } from "@/lib/tone";
import { Badge } from "./Badge";
import { InfoButton, type Info } from "./InfoButton";
import styles from "./StatCard.module.css";

type StatTag = { label: string; tone: Tone };

/** Figures longer than this, such as a low–high range, print smaller so they fit the narrowest card on one line. */
const LONG_VALUE = 10;

type Props = {
  icon: IconName;
  title: string;
  /** The one main figure. Left out when there is nothing to show; `empty` then says so in its place. */
  value?: string;
  /** A few words after the figure, such as "a year" or "in 6 pools". */
  unit?: string;
  /** A short coloured figure for the main one, such as a change or a safety score, shown in the card's top-right corner. */
  tag?: StatTag;
  /** What the figure means in plain words, with the other numbers worth knowing. Four lines at most, about 110 characters. */
  sentence: string;
  empty?: string;
  /** Explains the numbers behind an info button next to the title. */
  info?: Info;
  /** Learning mode explains the title with this term. */
  term?: TermId;
};

/** A percent change as a tag: green when it rose, red when it fell, grey when it prints as 0.00%. */
export function changeTag(value: number): StatTag {
  const direction = changeDirection(value);
  return { label: formatPercent(value, true), tone: direction === "up" ? "good" : direction === "down" ? "bad" : "neutral" };
}

/** A KPI card: the title, one main figure with an optional tag, and a sentence saying what it means. */
export function StatCard({ icon, title, value, unit, tag, sentence, empty = "No data yet", info, term }: Props) {
  return (
    <section className={styles.card}>
      <div className={styles.head}>
        <Icon name={icon} size={16} className={styles.icon} />
        <h2 className={styles.title}>{term ? <Term id={term}>{title}</Term> : title}</h2>
        {info && <InfoButton title={title} info={info} icon={icon} />}
        {tag && value !== undefined && (
          <span className={styles.corner}>
            <Badge tone={tag.tone} square>
              {tag.label}
            </Badge>
          </span>
        )}
      </div>
      {value === undefined ? (
        <p className={styles.empty}>{empty}</p>
      ) : (
        <p className={styles.figure}>
          <span className={`${styles.value} ${value.length > LONG_VALUE ? styles.long : ""} tabular`}>{value}</span>
          {unit && <span className={styles.unit}>{unit}</span>}
        </p>
      )}
      <p className={styles.sentence} title={sentence}>
        {sentence}
      </p>
    </section>
  );
}
