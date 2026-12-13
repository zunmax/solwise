"use client";

import { Popover } from "@base-ui/react/popover";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons/Icon";
import { TERMS, type TermId } from "@/lib/learn/terms";
import { useLearnPrefs } from "./learnPrefs";
import styles from "./Term.module.css";

/**
 * A word that learning mode explains: underlined, and opening a short card on hover, focus or tap. With learning mode
 * off it is plain text. It renders a button, so it must never sit inside a link or another button. */
export function Term({ id, children }: { id: TermId; children: ReactNode }) {
  const prefs = useLearnPrefs();
  if (!prefs?.learningMode) return children;
  const term = TERMS[id];
  return (
    <Popover.Root>
      <Popover.Trigger openOnHover delay={150} closeDelay={120} className={styles.term}>
        {children}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={styles.positioner} side="bottom" align="start" sideOffset={8}>
          <Popover.Popup className={styles.popup}>
            <Popover.Title className={styles.title}>
              <Icon name="BulbBulk" size={16} className={styles.icon} />
              {term.label}
            </Popover.Title>
            <Popover.Description className={styles.short}>{term.short}</Popover.Description>
            <p className={styles.example}>{term.example}</p>
            <Link href={`/learn/${term.lesson}`} className={styles.more}>
              Read the lesson
              <Icon name="ChevronRight" size={14} />
            </Link>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
