"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState, type MouseEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import { LearnControls } from "@/components/learn/LearnControls";
import { ActiveNav } from "./ActiveNav";
import { NavList } from "./NavList";
import { OwlMark } from "./OwlMark";
import styles from "./Sidebar.module.css";

const COINGECKO_URL = "https://www.coingecko.com/en/api?utm_source=solwise&utm_medium=referral";

/** Fixed to the left edge on wide screens; a drawer opened from the top bar on narrow ones. */
export function Sidebar() {
  const [open, setOpen] = useState(false);

  function closeOnLink(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  }

  const brand = (
    <Link href="/" className={styles.brand}>
      <OwlMark size={40} />
      solwise
    </Link>
  );

  return (
    <>
      <header className={styles.topbar}>
        {brand}
        {/* The sidebar is hidden on narrow screens, so the top bar carries the attribution there. */}
        <a className={styles.topCredit} href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
          <Image src="/brand/coingecko-symbol.svg" alt="" width={20} height={20} unoptimized />
          <span className={styles.topCreditText}>
            <span>Powered by</span>
            <span>Coingecko API</span>
          </span>
        </a>
        <button type="button" className={styles.menuButton} onClick={() => setOpen(true)} aria-label="Open menu">
          <Icon name="Menu" size={20} />
        </button>
      </header>
      <div className={open ? `${styles.backdrop} ${styles.backdropOpen}` : styles.backdrop} onClick={() => setOpen(false)} />
      <aside className={open ? `${styles.sidebar} ${styles.open}` : styles.sidebar} onClick={closeOnLink}>
        <div className={styles.sidebarHead}>
          {brand}
          <button type="button" className={styles.closeButton} onClick={() => setOpen(false)} aria-label="Close menu">
            <Icon name="X" size={18} />
          </button>
        </div>
        <Suspense fallback={<NavList activePath={null} activeSection={null} wallet={null} />}>
          <ActiveNav />
        </Suspense>
        <div className={styles.foot}>
          <LearnControls />
          {/* CoinGecko's attribution guide asks for its official logo, linked, with one of its texts such as "Powered by Coingecko API". */}
          <a className={styles.attribution} href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
            <span className={styles.geckoTile}>
              <Image src="/brand/coingecko-symbol.svg" alt="" width={22} height={22} unoptimized />
            </span>
            <span className={styles.credit}>
              <span className={styles.poweredBy}>Powered by</span>
              <span className={styles.geckoName}>Coingecko API</span>
            </span>
            <Icon name="ExternalLink" size={15} className={styles.linkIcon} />
          </a>
        </div>
      </aside>
    </>
  );
}
