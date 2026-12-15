"use client";

import { Icon, type IconName } from "@/components/icons/Icon";
import { setThemeChoice, useThemeChoice, type ThemeChoice } from "./theme";
import styles from "./ThemeControl.module.css";

const CHOICES: { id: ThemeChoice; label: string; icon: IconName }[] = [
  { id: "system", label: "Match device", icon: "DeviceDesktop" },
  { id: "light", label: "Light", icon: "Sun" },
  { id: "dark", label: "Dark", icon: "Moon" },
];

/** The sidebar's theme picker: light, dark, or whatever the device is set to. Kept in this browser only. */
export function ThemeControl() {
  const choice = useThemeChoice();
  return (
    <div className={styles.row}>
      <span className={styles.label}>Theme</span>
      <div className={styles.options} role="group" aria-label="Theme">
        {CHOICES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={choice === option.id}
            aria-label={option.label}
            title={option.label}
            className={choice === option.id ? `${styles.option} ${styles.on}` : styles.option}
            onClick={() => setThemeChoice(option.id)}
          >
            <Icon name={option.icon} size={16} />
          </button>
        ))}
      </div>
    </div>
  );
}
