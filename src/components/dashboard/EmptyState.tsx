import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import styles from "./EmptyState.module.css";

export function EmptyState({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <div className={styles.empty}>
      <span className={styles.tile}>
        <Icon name={icon} size={22} />
      </span>
      <p>{children}</p>
    </div>
  );
}
