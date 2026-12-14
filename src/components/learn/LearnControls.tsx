"use client";

import { Icon } from "@/components/icons/Icon";
import { updatePrefs, useLearnPrefs } from "./learnPrefs";
import styles from "./LearnControls.module.css";

/** The sidebar's learning switch: learning mode, where underlined words explain themselves. */
export function LearnControls() {
  const prefs = useLearnPrefs();
  if (!prefs) return <div className={styles.controls} aria-hidden="true" />;
  return (
    <div className={styles.controls}>
      <button
        type="button"
        role="switch"
        aria-checked={prefs.learningMode}
        className={styles.row}
        onClick={() => updatePrefs({ learningMode: !prefs.learningMode })}
      >
        <Icon name="BulbBulk" size={16} className={styles.icon} />
        <span className={styles.label}>Learning mode</span>
        <span className={prefs.learningMode ? `${styles.switch} ${styles.on}` : styles.switch} />
      </button>
    </div>
  );
}
