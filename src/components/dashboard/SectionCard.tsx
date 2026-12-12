import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import styles from "./SectionCard.module.css";

/** A way into one section of the app from the overview. */
export function SectionCard({ href, icon, title, text }: { href: string; icon: IconSvgElement; title: string; text: string }) {
  return (
    <Link href={href} className={styles.card}>
      <span className={styles.icon}>
        <HugeiconsIcon icon={icon} size={24} strokeWidth={1.8} />
      </span>
      <span className={styles.body}>
        <span className={styles.title}>{title}</span>
        <span className={styles.text}>{text}</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">
        <HugeiconsIcon icon={ArrowRight01Icon} size={20} strokeWidth={2} />
      </span>
    </Link>
  );
}
