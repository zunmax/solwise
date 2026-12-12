import styles from "./StatusStrip.module.css";

type Item = { label: string; value: string; tone: "brand" | "warn" };

export function StatusStrip({ items }: { items: Item[] }) {
  return (
    <ul className={styles.strip}>
      {items.map((item) => (
        <li key={item.label} className={styles.item}>
          <span className={`${styles.dot} ${styles[item.tone]}`} aria-hidden="true" />
          {item.label}: <strong className="tabular">{item.value}</strong>
        </li>
      ))}
    </ul>
  );
}
