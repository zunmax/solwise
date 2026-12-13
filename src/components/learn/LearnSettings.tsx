"use client";

import { Icon, type IconName } from "@/components/icons/Icon";
import { chooseRole, updatePrefs, useLearnPrefs, type LearnPrefs } from "./learnPrefs";
import styles from "./LearnSettings.module.css";

const SWITCHES: { key: "tours" | "learningMode"; icon: IconName; label: string; text: string }[] = [
  { key: "tours", icon: "PlayerPlay", label: "Guided tours", text: "A short walk through each page the first time you open it." },
  { key: "learningMode", icon: "BulbBulk", label: "Learning mode", text: "Underlined words explain themselves when you point at or tap them." },
];

/** How Solwise teaches this visitor: learner or pro, and each teaching aid on its own. */
export function LearnSettings() {
  const prefs = useLearnPrefs();
  return (
    <section className={styles.card} aria-label="How Solwise teaches you">
      <div className={styles.role}>
        <p className={styles.label}>I am</p>
        <div className={styles.segment} role="radiogroup" aria-label="Your level">
          {(["learner", "pro"] as const).map((role) => (
            <button
              key={role}
              type="button"
              role="radio"
              aria-checked={prefs?.role === role}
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
      <button
        type="button"
        className={styles.reset}
        disabled={!prefs?.toursSeen.length}
        onClick={() => updatePrefs({ toursSeen: [], tours: true })}
      >
        Show every tour again
      </button>
    </section>
  );
}

function Switch({ item, prefs }: { item: (typeof SWITCHES)[number]; prefs: LearnPrefs | null }) {
  const on = Boolean(prefs?.[item.key]);
  return (
    <button type="button" role="switch" aria-checked={on} className={styles.switchRow} onClick={() => updatePrefs({ [item.key]: !on })}>
      <Icon name={item.icon} size={18} className={styles.icon} />
      <span className={styles.text}>
        <span className={styles.switchLabel}>{item.label}</span>
        <span className={styles.hint}>{item.text}</span>
      </span>
      <span className={on ? `${styles.switch} ${styles.on}` : styles.switch} />
    </button>
  );
}
