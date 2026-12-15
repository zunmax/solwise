import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import styles from "./BackLink.module.css";

/** A small pill above a Learn page's title that leads one level up: from a lesson to its topic, or from a topic to Learn. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={styles.back}>
      <Icon name="ArrowLeft" size={16} />
      {label}
    </Link>
  );
}
