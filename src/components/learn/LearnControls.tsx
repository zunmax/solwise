"use client";

import { Icon } from "@/components/icons/Icon";
import { updatePrefs, useLearnPrefs } from "./learnPrefs";
import { replayTour, useCurrentTour } from "./tourStore";
import styles from "./LearnControls.module.css";

/** The sidebar's learning switches: learning mode, and a replay of the page's tour when the page has one. */
export function LearnControls() {
  const prefs = useLearnPrefs();
  const tour = useCurrentTour();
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
      {tour && (
        <button type="button" className={styles.row} onClick={replayTour}>
          <Icon name="PlayerPlay" size={16} className={styles.icon} />
          <span className={styles.label}>Show this page&apos;s tour</span>
        </button>
      )}
    </div>
  );
}
