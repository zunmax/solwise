"use client";

import { Icon, type IconName } from "@/components/icons/Icon";
import { chooseRole, updatePrefs, useLearnPrefs, type LearnPrefs } from "./learnPrefs";
import styles from "./LearnSettings.module.css";

const SWITCHES: { key: "learningMode"; icon: IconName; label: string; text: string }[] = [
  { key: "learningMode", icon: "BulbBulk", label: "Learning mode", text: "Underlined words explain themselves when you point at or tap them." },
];

/** How Solwise teaches this visitor, in one thin bar: learner or pro, and each teaching aid on its own. */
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
      {SWITCHES.map((item) => (
        <Switch key={item.key} item={item} prefs={prefs} />
      ))}
    </section>
  );
}

function Switch({ item, prefs }: { item: (typeof SWITCHES)[number]; prefs: LearnPrefs | null }) {
  const on = Boolean(prefs?.[item.key]);
  return (
    <button type="button" role="switch" aria-checked={on} className={styles.switchRow} title={item.text} onClick={() => updatePrefs({ [item.key]: !on })}>
      <Icon name={item.icon} size={16} className={styles.icon} />
      <span className={styles.switchLabel}>{item.label}</span>
      <span className={on ? `${styles.switch} ${styles.on}` : styles.switch} />
    </button>
  );
}
