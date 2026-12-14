"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import styles from "./Landing.module.css";

/** Blinds: five bands drop over the page, then the links rise in. The links lead to the page's own sections and the app. */
export function LandingMenu({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    closer.current?.focus();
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

  return (
    <>
      <button ref={opener} type="button" className={styles.menuButton} onClick={() => setOpen(true)} aria-expanded={open} aria-controls="landing-menu">
        Menu
        <span className={styles.menuDisc}>
          <Icon name="Menu" size={18} />
        </span>
      </button>
      <div id="landing-menu" className={`${styles.blinds} ${open ? styles.blindsOpen : ""}`} inert={!open}>
        {[0, 1, 2, 3, 4].map((band) => (
          <i key={band} style={{ top: `${band * 20}%`, transitionDelay: `${band * 50}ms` }} />
        ))}
        <nav aria-label="Sections">
          {links.map((link, index) => (
            <Link key={link.href} href={link.href} style={{ transitionDelay: open ? `${350 + index * 60}ms` : "0ms" }} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
        <button ref={closer} type="button" className={styles.blindsClose} onClick={close} aria-label="Close menu">
          <Icon name="X" size={22} />
        </button>
      </div>
    </>
  );
}
