import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { InfoButton, type Info } from "./InfoButton";
import styles from "./Panel.module.css";

type Props = {
  id?: string;
  icon: IconName;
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
          <Icon name={icon} size={18} />
        </span>
        <h2 className={styles.title}>{title}</h2>
        {info && <InfoButton title={title} info={info} icon={icon} />}
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}
