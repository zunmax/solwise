"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Icon, type IconName } from "@/components/icons/Icon";
import { chooseRole, useLearnPrefs, type Role } from "./learnPrefs";
import styles from "./WelcomeDialog.module.css";

const CHOICES: { role: Role; icon: IconName; title: string; text: string }[] = [
  {
    role: "learner",
    icon: "BookBulk",
    title: "I'm learning",
    text: "Each page gives you a short guided tour, and words like yield or funding explain themselves when you point at them.",
  },
  {
    role: "pro",
    icon: "CrownBulk",
    title: "I know DeFi",
    text: "No tours and no underlined words, just the numbers. Every lesson is still in Learn when you want it.",
  },
];

/**
 * Asked once, on the first visit: the answer sets whether tours and learning mode start on. It can be changed in Learn.
 * It only traps focus: a full modal hides the page from screen readers while panels are still streaming in, and the
 * panels that arrive then no longer match the server's HTML. The backdrop still blocks clicks on the page. */
export function WelcomeDialog() {
  const prefs = useLearnPrefs();
  const open = prefs !== null && prefs.role === null;
  return (
    <Dialog.Root open={open} modal="trap-focus" disablePointerDismissal>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Viewport className={styles.viewport}>
          <Dialog.Popup className={styles.popup}>
            <Dialog.Title className={styles.title}>Welcome to Solwise</Dialog.Title>
            <Dialog.Description className={styles.lead}>
              How well do you know Solana DeFi? I will set things up to match. You can change this any time in Learn.
            </Dialog.Description>
            <div className={styles.choices}>
              {CHOICES.map((choice) => (
                <button key={choice.role} type="button" className={styles.choice} onClick={() => chooseRole(choice.role)}>
                  <span className={styles.tile}>
                    <Icon name={choice.icon} size={22} />
                  </span>
                  <span className={styles.choiceTitle}>{choice.title}</span>
                  <span className={styles.choiceText}>{choice.text}</span>
                </button>
              ))}
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
