import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";
import { InfoButton, type Info } from "./InfoButton";
import styles from "./Panel.module.css";

type Props = {
  id?: string;
  icon: IconSvgElement;
  title: string;
  actions?: ReactNode;
  /** Explains the panel behind an info button next to its title. */
  info?: Info;
  children: ReactNode;
};

export function Panel({ id, icon, title, actions, info, children }: Props) {
  return (
    <section id={id} className={styles.panel}>
      <header className={styles.head}>
        <span className={styles.icon}>
          <HugeiconsIcon icon={icon} size={22} strokeWidth={1.7} />
        </span>
        <h2 className={styles.title}>{title}</h2>
        {info && <InfoButton title={title} info={info} />}
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}
