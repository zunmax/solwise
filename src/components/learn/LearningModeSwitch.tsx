"use client";

import { Icon } from "@/components/icons/Icon";
import { updatePrefs, useLearnPrefs } from "./learnPrefs";
import styles from "./LearningModeSwitch.module.css";

/** The learning mode switch, as a full-width sidebar row or as a pill in the Learn hub's settings bar. */
export function LearningModeSwitch({ look }: { look: "sidebar" | "bar" }) {
  const on = Boolean(useLearnPrefs()?.learningMode);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className={`${styles.row} ${styles[look]}`}
      title="Underlined words explain themselves when you point at or tap them."
      onClick={() => updatePrefs({ learningMode: !on })}
    >
      <Icon name="BulbBulk" size={16} className={styles.icon} />
      <span className={styles.label}>Learning mode</span>
      <span className={on ? `${styles.track} ${styles.on}` : styles.track} />
    </button>
  );
}
