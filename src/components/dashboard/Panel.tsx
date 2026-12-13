import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { Term } from "@/components/learn/Term";
import type { TermId } from "@/lib/learn/terms";
import { InfoButton, type Info } from "./InfoButton";
import styles from "./Panel.module.css";

type Props = {
  id?: string;
  icon: IconName;
  title: string;
  actions?: ReactNode;
  /** Explains the panel behind an info button next to its title. */
  info?: Info;
  /** Learning mode explains the title with this term. */
  term?: TermId;
  /** Names the panel as a step of the page's guided tour. */
  tour?: string;
  children: ReactNode;
};

export function Panel({ id, icon, title, actions, info, term, tour, children }: Props) {
  return (
    <section id={id} className={styles.panel} data-tour={tour}>
      <header className={styles.head}>
        <span className={styles.icon}>
          <Icon name={icon} size={18} />
        </span>
        <h2 className={styles.title}>{term ? <Term id={term}>{title}</Term> : title}</h2>
        {info && <InfoButton title={title} info={info} icon={icon} />}
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}
