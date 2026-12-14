import Link from "next/link";
import { Icon, type IconName } from "@/components/icons/Icon";
import { NavPending } from "./NavPending";
import styles from "./Sidebar.module.css";

type NavItem = {
  label: string;
  icon: IconName;
  /** Wallet items switch between Holdings and Loans of the wallet open now, or open the empty address form. */
  href: (wallet: string | null) => string;
  /** `section` is the address form's `?section=` value, which says which wallet page it leads to. */
  matches: (path: string, section: string | null) => boolean;
};

const SECTIONS: { title: string | null; items: NavItem[] }[] = [
  {
    title: null,
    items: [
      { label: "Overview", icon: "LayoutDashboardBulk", href: () => "/overview", matches: (path) => path === "/overview" },
      { label: "Learn", icon: "BookBulk", href: () => "/learn", matches: (path) => path.startsWith("/learn") },
    ],
  },
  {
    title: "Trade",
    items: [
      { label: "LP planner", icon: "ArrowsExchangeBulk", href: () => "/lp", matches: (path) => path.startsWith("/lp") },
      { label: "Funding & basis", icon: "CirclePercentageBulk", href: () => "/funding", matches: (path) => path.startsWith("/funding") },
    ],
  },
  {
    title: "Earn",
    items: [
      {
        label: "Yield finder",
        icon: "MoneybagBulk",
        href: () => "/earn",
        /** The finder and each option's own page, /earn/{exposure}/{id}. */
        matches: (path) => path === "/earn" || (path.startsWith("/earn/") && path.split("/").length === 4),
      },
      { label: "Weigh up", icon: "ScaleBulk", href: () => "/earn/weigh", matches: (path) => path === "/earn/weigh" },
      { label: "Grow", icon: "PlantBulk", href: () => "/earn/grow", matches: (path) => path === "/earn/grow" },
    ],
  },
  {
    title: "Markets",
    items: [
      { label: "Stablecoins", icon: "CurrencyDollarBulk", href: () => "/stablecoins", matches: (path) => path.startsWith("/stablecoins") },
      { label: "Market mood", icon: "ChartLineBulk", href: () => "/mood", matches: (path) => path.startsWith("/mood") },
      { label: "Token check", icon: "ShieldBulk", href: () => "/token", matches: (path) => path === "/token" },
    ],
  },
  {
    title: "Wallet",
    items: [
      {
        label: "Holdings",
        icon: "WalletBulk",
        href: (wallet) => (wallet ? `/wallet/${wallet}` : "/wallet"),
        matches: (path, section) => /^\/wallet\/[^/]+$/.test(path) || (path === "/wallet" && section !== "loans"),
      },
      {
        label: "Loans",
        icon: "BuildingBankBulk",
        href: (wallet) => (wallet ? `/wallet/${wallet}/loans` : "/wallet?section=loans"),
        matches: (path, section) => path.endsWith("/loans") || (path === "/wallet" && section === "loans"),
      },
    ],
  },
];

type Props = { activePath: string | null; activeSection: string | null; wallet: string | null };

/** `activePath` is null while the current URL is not known yet, so no item is highlighted. */
export function NavList({ activePath, activeSection, wallet }: Props) {
  return (
    <nav className={`${styles.nav} scroll-list`} aria-label="Main">
      {SECTIONS.map((section) => (
        <div key={section.title ?? "main"} className={styles.section}>
          {section.title && <p className={styles.sectionTitle}>{section.title}</p>}
          {section.items.map((item) => {
            const active = activePath !== null && item.matches(activePath, activeSection);
            return (
              <Link
                key={item.label}
                href={item.href(wallet)}
                className={active ? `${styles.link} ${styles.active}` : styles.link}
                aria-current={active ? "page" : undefined}
                data-tour={`nav-${item.label.toLowerCase()}`}
              >
                <Icon name={item.icon} size={16} className={styles.icon} />
                {item.label}
                <NavPending />
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
