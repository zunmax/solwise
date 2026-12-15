import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import styles from "./EmptyState.module.css";

/** The height an empty state needs, the same as `.empty`'s min-height; a box shorter than this takes the `compact` form. */
export const EMPTY_STATE_HEIGHT = 200;

/** `compact` sets the icon and line on one row with no minimum height, to fit a short fixed box such as a one-line strip.
`action` is a button or link shown below the line. */
export function EmptyState({
  icon,
  compact = false,
  action,
  children,
}: {
  icon: IconName;
  compact?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={`${styles.empty} ${compact ? styles.compact : ""}`}>
      {compact ? (
        <Icon name={icon} size={16} />
      ) : (
        <span className={styles.tile}>
          <Icon name={icon} size={22} />
        </span>
      )}
      <p>{children}</p>
      {action}
    </div>
  );
}
