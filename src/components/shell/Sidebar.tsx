import { ChartHistogramIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Suspense } from "react";
import { ActiveNav } from "./ActiveNav";
import { NavList } from "./NavList";
import styles from "./Sidebar.module.css";

/** The current URL is request data, so the highlighted item streams in after the static shell. */
export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <Link href="/" className={styles.brand}>
        <span className={styles.logo}>
          <HugeiconsIcon icon={ChartHistogramIcon} size={22} strokeWidth={2} />
        </span>
        Bagcheck
      </Link>
      <Suspense fallback={<NavList activePath={null} />}>
        <ActiveNav />
      </Suspense>
    </aside>
  );
}
