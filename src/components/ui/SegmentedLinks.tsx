import Link from "next/link";
import type { CSSProperties } from "react";
import type { LinkOption } from "./LinkSelect";
import styles from "./SegmentedLinks.module.css";

/**
 * Loopo's segmented control, built from links so each choice is a shareable URL. The white thumb slides to the chosen
 * segment, because the same element stays mounted across client-side navigations. */
export function SegmentedLinks({ label, options, selected }: { label: string; options: LinkOption[]; selected: string }) {
  const index = Math.max(0, options.findIndex((option) => option.id === selected));
  const position = { "--count": options.length, "--index": index } as CSSProperties;
  return (
    <nav className={styles.control} style={position} aria-label={label}>
      <span className={styles.thumb} aria-hidden="true" />
      {options.map((option, optionIndex) => (
        <Link
          key={option.id}
          href={option.href}
          className={optionIndex === index ? `${styles.segment} ${styles.active}` : styles.segment}
          aria-current={optionIndex === index ? "page" : undefined}
        >
          {option.label}
        </Link>
      ))}
    </nav>
  );
}
