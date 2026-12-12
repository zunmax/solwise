import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";
import styles from "./EmptyState.module.css";

export function EmptyState({ icon, children }: { icon: IconSvgElement; children: ReactNode }) {
  return (
    <div className={styles.empty}>
      <HugeiconsIcon icon={icon} size={28} strokeWidth={1.6} />
      <p>{children}</p>
    </div>
  );
}
