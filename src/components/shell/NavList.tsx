import { Coins01Icon, DashboardSquare01Icon, Wallet01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import styles from "./Sidebar.module.css";

type NavItem = { href: string; label: string; icon: IconSvgElement; matches: (path: string) => boolean };

const SECTIONS: { title: string | null; items: NavItem[] }[] = [
  {
    title: null,
    items: [{ href: "/", label: "Dashboard", icon: DashboardSquare01Icon, matches: (path) => path === "/" }],
  },
  {
    title: "Markets",
    items: [
      { href: "/stablecoins", label: "Stablecoins", icon: Coins01Icon, matches: (path) => path.startsWith("/stablecoins") },
    ],
  },
  {
    title: "Wallet",
    items: [{ href: "/wallet", label: "Wallet check", icon: Wallet01Icon, matches: (path) => path.startsWith("/wallet") }],
  },
];

/** `activePath` is null while the current URL is not known yet, so no item is highlighted. */
export function NavList({ activePath }: { activePath: string | null }) {
  return (
    <nav className={styles.nav} aria-label="Main">
      {SECTIONS.map((section) => (
        <div key={section.title ?? "main"} className={styles.section}>
          {section.title && <p className={styles.sectionTitle}>{section.title}</p>}
          {section.items.map((item) => {
            const active = activePath !== null && item.matches(activePath);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? `${styles.link} ${styles.active}` : styles.link}
                aria-current={active ? "page" : undefined}
              >
                <span className={styles.icon}>
                  <HugeiconsIcon icon={item.icon} size={20} strokeWidth={1.7} />
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
