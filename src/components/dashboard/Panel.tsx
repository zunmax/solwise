import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";
import styles from "./Panel.module.css";

type Props = {
  id?: string;
  icon: IconSvgElement;
  title: string;
  actions?: ReactNode;
  /** Where the numbers come from, such as "CoinGecko /coins/markets". */
  source?: string;
  children: ReactNode;
};

export function Panel({ id, icon, title, actions, source, children }: Props) {
  return (
    <section id={id} className={styles.panel}>
      <header className={styles.head}>
        <span className={styles.icon}>
          <HugeiconsIcon icon={icon} size={22} strokeWidth={1.7} />
        </span>
        <h2 className={styles.title}>{title}</h2>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
      {source && <p className={styles.source}>Source: {source}</p>}
    </section>
  );
}
