"use client";

import { Menu } from "@base-ui/react/menu";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import styles from "./SentenceToken.module.css";

export type LinkOption = { id: string; label: string; href: string };

/** A choice in a planner sentence, opening a menu where each option is a link, so the choice lives in the URL. */
export function LinkSelect({ label, options, selected }: { label: string; options: LinkOption[]; selected: string }) {
  const current = options.find((option) => option.id === selected) ?? options[0];
  return (
    <Menu.Root>
      <Menu.Trigger className={styles.token} aria-label={`${label}: ${current.label}`}>
        {current.label}
        <Icon name="ChevronDown" size={14} className={styles.chevron} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className={styles.positioner} align="start" sideOffset={6}>
          <Menu.Popup className={`${styles.popup} ${styles.menu} scroll-list`}>
            {options.map((option) => (
              <Menu.LinkItem
                key={option.id}
                className={styles.item}
                closeOnClick
                aria-current={option.id === current.id ? "page" : undefined}
                render={<Link href={option.href} />}
              >
                {option.label}
                {option.id === current.id && <Icon name="Check" size={14} className={styles.check} />}
              </Menu.LinkItem>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
