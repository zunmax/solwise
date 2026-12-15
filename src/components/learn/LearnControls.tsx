"use client";

import { LearningModeSwitch } from "./LearningModeSwitch";
import { useLearnPrefs } from "./learnPrefs";
import styles from "./LearnControls.module.css";

/** The sidebar's learning switch. Until the saved preferences load it holds the row's space, empty. */
export function LearnControls() {
  const prefs = useLearnPrefs();
  return <div className={styles.controls}>{prefs ? <LearningModeSwitch look="sidebar" /> : null}</div>;
}
