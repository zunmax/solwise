import type { Tone } from "@/lib/tone";
import { Badge } from "./Badge";
import styles from "./FactList.module.css";

export type Fact = { label: string; value: string; tone: Tone; sentence: string };

/** Yes-or-no facts about a token, each with a coloured answer and a line saying what it means for a holder. */
export function FactList({ facts }: { facts: Fact[] }) {
  return (
    <ul className={styles.list}>
      {facts.map((fact) => (
        <li key={fact.label} className={styles.fact}>
          <span className={styles.label}>{fact.label}</span>
          <Badge tone={fact.tone}>{fact.value}</Badge>
          <p className={styles.sentence}>{fact.sentence}</p>
        </li>
      ))}
    </ul>
  );
}
