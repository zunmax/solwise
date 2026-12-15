import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { Term } from "@/components/learn/Term";
import type { TermId } from "@/lib/learn/terms";
import { InfoButton, type Info } from "./InfoButton";
import styles from "./Panel.module.css";

type Props = {
  icon: IconName;
  title: string;
  /** Explains the panel behind an info button next to its title. */
  info?: Info;
  /** Learning mode explains the title with this term. */
  term?: TermId;
  children: ReactNode;
};

export function Panel({ icon, title, info, term, children }: Props) {
  return (
    <section className={styles.panel}>
      <header className={styles.head}>
        <span className={styles.icon}>
          <Icon name={icon} size={18} />
        </span>
        <h2 className={styles.title}>{term ? <Term id={term}>{title}</Term> : title}</h2>
        {info && <InfoButton title={title} info={info} icon={icon} />}
      </header>
      {children}
    </section>
  );
}
