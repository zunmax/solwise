"use client";

import { LearningModeSwitch } from "./LearningModeSwitch";
import { chooseRole, useLearnPrefs } from "./learnPrefs";
import styles from "./LearnSettings.module.css";

/** How Solwise teaches this visitor: learner or pro, and learning mode. */
export function LearnSettings() {
  const prefs = useLearnPrefs();
  return (
    <section className={styles.bar} aria-label="How Solwise teaches you">
      <div className={styles.role}>
        <span className={styles.label}>I am</span>
        <div className={styles.segment} role="group" aria-label="Your level">
          {(["learner", "pro"] as const).map((role) => (
            <button
              key={role}
              type="button"
              aria-pressed={prefs?.role === role}
              className={prefs?.role === role ? `${styles.option} ${styles.optionOn}` : styles.option}
              onClick={() => chooseRole(role)}
            >
              {role === "learner" ? "Learning" : "A pro"}
            </button>
          ))}
        </div>
      </div>
      <LearningModeSwitch look="bar" />
    </section>
  );
}
