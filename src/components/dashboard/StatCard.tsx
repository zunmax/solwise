import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Badge, type Tone } from "./Badge";
import styles from "./StatCard.module.css";

type Props = {
  icon: IconSvgElement;
  title: string;
  note: string;
  badge?: { label: string; tone: Tone };
  metrics: { value: string; label: string }[];
};

export function StatCard({ icon, title, note, badge, metrics }: Props) {
  return (
    <section className={styles.card}>
      <div className={styles.head}>
        <span className={styles.icon}>
          <HugeiconsIcon icon={icon} size={26} strokeWidth={1.8} />
        </span>
        <div className={styles.titles}>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.note}>
            {note}
            {badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
          </p>
        </div>
      </div>
      <dl className={styles.metrics}>
        {metrics.map((metric) => (
          <div key={metric.label} className={styles.metric}>
            <dt className={styles.metricLabel}>{metric.label}</dt>
            <dd className={`${styles.metricValue} tabular`}>{metric.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
