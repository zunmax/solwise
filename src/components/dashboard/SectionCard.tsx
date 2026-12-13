import Link from "next/link";
import { Icon, type IconName } from "@/components/icons/Icon";
import styles from "./SectionCard.module.css";

/** A way into one section of the app from the overview. */
export function SectionCard({ href, icon, title, text }: { href: string; icon: IconName; title: string; text: string }) {
  return (
    <Link href={href} className={styles.card}>
      <span className={styles.icon}>
        <Icon name={icon} size={20} />
      </span>
      <span className={styles.body}>
        <span className={styles.title}>{title}</span>
        <span className={styles.text}>{text}</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">
        <Icon name="ChevronRight" size={16} />
      </span>
    </Link>
  );
}
