"use client";

import { Cancel01Icon, ChartHistogramIcon, Menu01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, type MouseEvent } from "react";
import { ActiveNav } from "./ActiveNav";
import { NavList } from "./NavList";
import styles from "./Sidebar.module.css";

const COINGECKO_URL = "https://www.coingecko.com/en/api?utm_source=bagcheck&utm_medium=referral";

/** Fixed to the left edge on wide screens; a drawer opened from the top bar on narrow ones. */
export function Sidebar() {
  const [open, setOpen] = useState(false);

  function closeOnLink(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  }

  const brand = (
    <Link href="/" className={styles.brand}>
      <span className={styles.logo}>
        <HugeiconsIcon icon={ChartHistogramIcon} size={22} strokeWidth={2} />
      </span>
      Bagcheck
    </Link>
  );

  return (
    <>
      <header className={styles.topbar}>
        {brand}
        <button type="button" className={styles.menuButton} onClick={() => setOpen(true)} aria-label="Open menu">
          <HugeiconsIcon icon={Menu01Icon} size={22} strokeWidth={1.8} />
        </button>
      </header>
      <div className={open ? `${styles.backdrop} ${styles.backdropOpen}` : styles.backdrop} onClick={() => setOpen(false)} />
      <aside className={open ? `${styles.sidebar} ${styles.open}` : styles.sidebar} onClick={closeOnLink}>
        <div className={styles.sidebarHead}>
          {brand}
          <button type="button" className={styles.closeButton} onClick={() => setOpen(false)} aria-label="Close menu">
            <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={1.8} />
          </button>
        </div>
        <Suspense fallback={<NavList activePath={null} activeSection={null} wallet={null} />}>
          <ActiveNav />
        </Suspense>
        {/* CoinGecko's attribution guide asks for its official logo, linked, with "Data powered by" beside it. */}
        <a className={styles.attribution} href={COINGECKO_URL} target="_blank" rel="noopener noreferrer" aria-label="Data powered by CoinGecko">
          <span className={styles.poweredBy}>Data powered by</span>
          <Image className={styles.logoOnLight} src="/brand/coingecko-on-light.svg" alt="" width={110} height={24} unoptimized />
          <Image className={styles.logoOnDark} src="/brand/coingecko-on-dark.svg" alt="" width={110} height={24} unoptimized />
        </a>
      </aside>
    </>
  );
}
