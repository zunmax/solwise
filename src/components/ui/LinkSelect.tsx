"use client";

import { Menu } from "@base-ui/react/menu";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import styles from "./SentenceToken.module.css";
import { useClothDrop } from "./useClothDrop";

export type LinkOption = { id: string; label: string; href: string };

/** A choice in a planner sentence, opening a menu where each option is a link, so the choice lives in the URL. */
export function LinkSelect({ label, options, selected }: { label: string; options: LinkOption[]; selected: string }) {
  const current = options.find((option) => option.id === selected) ?? options[0];
  const { root, stage, canvas, body, inner, actionsRef, onOpenChange } = useClothDrop();
  return (
    <Menu.Root actionsRef={actionsRef} onOpenChange={onOpenChange}>
      <Menu.Trigger className={styles.token} aria-label={`${label}: ${current.label}`}>
        {current.label}
        <Icon name="ChevronDown" size={14} className={styles.chevron} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className={styles.positioner} align="start" sideOffset={6}>
          <div ref={root} className={styles.drop}>
            <div ref={stage} className={styles.cloth} aria-hidden>
              <canvas ref={canvas} />
            </div>
            <Menu.Popup ref={body} className={styles.popup}>
              <div ref={inner} className={`${styles.menu} scroll-list`}>
                {options.map((option) => (
                  <Menu.LinkItem
                    key={option.id}
                    className={styles.item}
                    closeOnClick
                    aria-current={option.id === current.id ? "page" : undefined}
                    render={<Link href={option.href} />}
                  >
                    {option.label}
                  </Menu.LinkItem>
                ))}
              </div>
            </Menu.Popup>
          </div>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
