"use client";

import { Dialog } from "@base-ui/react/dialog";
import { Icon, type IconName } from "@/components/icons/Icon";
import styles from "./InfoButton.module.css";

/** What a panel or card shows, and how its numbers are worked out. */
export type Info = { about: string; method?: string };

/**
 * An info button that opens a centred dialog over a blurred page: what the card shows and, when given, how its numbers
 * are worked out. Escape, the close button or a click outside closes it, and focus returns to the button. */
export function InfoButton({ title, info, icon = "InfoCircle" }: { title: string; info: Info; icon?: IconName }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className={styles.button} aria-label={`About ${title}`}>
        <Icon name="InfoCircle" size={16} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Viewport className={styles.viewport}>
          <Dialog.Popup className={styles.popup}>
            <header className={styles.head}>
              <span className={styles.tile}>
                <Icon name={icon} size={20} />
              </span>
              <Dialog.Title className={styles.title}>{title}</Dialog.Title>
              <Dialog.Close className={styles.close} aria-label="Close">
                <Icon name="X" size={16} />
              </Dialog.Close>
            </header>
            <div className={info.method ? styles.columns : `${styles.columns} ${styles.single}`}>
              <section className={styles.part}>
                <p className={styles.label}>
                  <Icon name="InfoCircle" size={13} />
                  What it shows
                </p>
                <Dialog.Description className={styles.about}>{info.about}</Dialog.Description>
              </section>
              {info.method && (
                <section className={styles.part}>
                  <p className={styles.label}>
                    <Icon name="ListBulk" size={13} />
                    How it is worked out
                  </p>
                  <p className={styles.method}>{info.method}</p>
                </section>
              )}
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
