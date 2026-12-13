"use client";

import { Menu } from "@base-ui/react/menu";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import styles from "./LinkSelect.module.css";

export type LinkOption = { id: string; label: string; href: string };

/** Loopo's select, where each option is a link, so the chosen item lives in the URL and can be shared. */
export function LinkSelect({ label, options, selected }: { label: string; options: LinkOption[]; selected: string }) {
  const current = options.find((option) => option.id === selected) ?? options[0];
  return (
    <Menu.Root>
      <Menu.Trigger className={styles.trigger} aria-label={`${label}: ${current.label}`}>
        <span className={styles.value}>{current.label}</span>
        <Icon name="ChevronDown" size={14} className={styles.chevron} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className={styles.positioner} align="start" sideOffset={6}>
          <Menu.Popup className={styles.popup}>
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
