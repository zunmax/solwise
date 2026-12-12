import {
  Activity01Icon,
  BankIcon,
  Calendar03Icon,
  ChartUpIcon,
  Coins01Icon,
  DashboardSquare01Icon,
  DropletIcon,
  PercentSquareIcon,
  PieChartIcon,
  PiggyBankIcon,
  Shield01Icon,
  StakeIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import styles from "./Sidebar.module.css";

type NavItem = {
  label: string;
  icon: IconSvgElement;
  /** Wallet items open the remembered wallet, or the address form when there is none. */
  href: (wallet: string | null) => string;
  /** `section` is the address form's `?section=` value, which says which wallet page it leads to. */
  matches: (path: string, section: string | null) => boolean;
};

const SECTIONS: { title: string | null; items: NavItem[] }[] = [
  {
    title: null,
    items: [{ label: "Overview", icon: DashboardSquare01Icon, href: () => "/", matches: (path) => path === "/" }],
  },
  {
    title: "Trade",
    items: [
      { label: "LP planner", icon: DropletIcon, href: () => "/lp", matches: (path) => path.startsWith("/lp") },
      { label: "Funding & basis", icon: PercentSquareIcon, href: () => "/funding", matches: (path) => path.startsWith("/funding") },
    ],
  },
  {
    title: "Earn",
    items: [
      { label: "Lend & borrow", icon: PiggyBankIcon, href: () => "/lending", matches: (path) => path.startsWith("/lending") },
      { label: "Liquid staking", icon: StakeIcon, href: () => "/staking", matches: (path) => path.startsWith("/staking") },
      { label: "Pool yields", icon: ChartUpIcon, href: () => "/pools", matches: (path) => path.startsWith("/pools") },
      { label: "Fixed yield", icon: Calendar03Icon, href: () => "/fixed-yield", matches: (path) => path.startsWith("/fixed-yield") },
    ],
  },
  {
    title: "Protocols",
    items: [
      { label: "Jupiter JLP", icon: PieChartIcon, href: () => "/jlp", matches: (path) => path.startsWith("/jlp") },
      { label: "Hylo", icon: Shield01Icon, href: () => "/hylo", matches: (path) => path.startsWith("/hylo") },
    ],
  },
  {
    title: "Markets",
    items: [
      { label: "Stablecoins", icon: Coins01Icon, href: () => "/stablecoins", matches: (path) => path.startsWith("/stablecoins") },
      { label: "Market mood", icon: Activity01Icon, href: () => "/mood", matches: (path) => path.startsWith("/mood") },
    ],
  },
  {
    title: "Wallet",
    items: [
      {
        label: "Holdings",
        icon: Wallet01Icon,
        href: (wallet) => (wallet ? `/wallet/${wallet}` : "/wallet"),
        matches: (path, section) => /^\/wallet\/[^/]+$/.test(path) || (path === "/wallet" && section !== "loans"),
      },
      {
        label: "Loans",
        icon: BankIcon,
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
