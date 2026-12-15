"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import { LearnControls } from "@/components/learn/LearnControls";
import { ActiveNav } from "./ActiveNav";
import { NavList } from "./NavList";
import { OwlMark } from "./OwlMark";
import { ThemeControl } from "./ThemeControl";
import styles from "./Sidebar.module.css";

const COINGECKO_URL = "https://www.coingecko.com/en/api?utm_source=solwise&utm_medium=referral";

/** Fixed to the left edge on wide screens; a drawer opened from the top bar on narrow ones. */
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    menuButton.current?.focus();
  }, []);

  function closeOnLink(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  }

  /** While the drawer is open, focus starts in it, Escape closes it and the page behind it does not scroll. */
  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = overflow;
    };
  }, [open, close]);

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
        <button
          ref={menuButton}
          type="button"
          className={styles.menuButton}
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="site-menu"
        >
          <Icon name="Menu" size={20} />
        </button>
      </header>
      <div className={open ? `${styles.backdrop} ${styles.backdropOpen}` : styles.backdrop} onClick={close} />
      <aside id="site-menu" className={open ? `${styles.sidebar} ${styles.open}` : styles.sidebar} onClick={closeOnLink}>
        <div className={styles.sidebarHead}>
          {brand}
          <button ref={closeButton} type="button" className={styles.closeButton} onClick={close} aria-label="Close menu">
            <Icon name="X" size={18} />
          </button>
        </div>
        <Suspense fallback={<NavList activePath={null} activeSection={null} wallet={null} />}>
          <ActiveNav />
        </Suspense>
        <div className={styles.foot}>
          <ThemeControl />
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
