import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { OwlMark } from "@/components/shell/OwlMark";
import type { Feature } from "./content";
import styles from "./Landing.module.css";

const COINGECKO_URL = "https://www.coingecko.com/en/api?utm_source=solwise&utm_medium=referral";

/** The footer's link columns, in the sidebar's groups, by feature id. */
const COLUMNS: { title: string; ids: string[]; extra?: { href: string; label: string }[] }[] = [
  { title: "Earn", ids: ["yield", "weigh", "grow"] },
  { title: "Trade", ids: ["lp", "funding"] },
  { title: "Markets", ids: ["stable", "mood", "token"] },
  { title: "Wallet and learning", ids: ["wallet", "loans"], extra: [{ href: "/learn", label: "Learn with Sol" }] },
];

/**
 * The landing page's footer: the brand and what Solwise is, the sections in the sidebar's groups, CoinGecko's
 * attribution as its guide asks (its logo, linked, with "Powered by Coingecko API"), and the note that the scores are
 * Solwise's own. */
export function LandingFooter({ features, tagline, note }: { features: Feature[]; tagline: string; note: string }) {
  const byId = Object.fromEntries(features.map((feature) => [feature.id, feature]));
  return (
    <footer className={styles.footer}>
      <div className={styles.footerTop}>
        <div className={styles.footerBrand}>
          <Link href="/" className={styles.footerLogo}>
            <OwlMark size={30} />
            solwise
          </Link>
          <p>{tagline}</p>
          <a className={styles.gecko} href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
            <span className={styles.geckoTile}>
              <Image src="/brand/coingecko-symbol.svg" alt="" width={24} height={24} unoptimized />
            </span>
            <span className={styles.geckoText}>
              <span>Powered by</span>
              <b>Coingecko API</b>
            </span>
            <Icon name="ExternalLink" size={16} />
          </a>
        </div>
        <nav className={styles.footerLinks} aria-label="Sections">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3>{column.title}</h3>
              <ul>
                {column.ids.map((id) => (
                  <li key={id}>
                    <Link href={byId[id].href}>{byId[id].name}</Link>
                  </li>
                ))}
                {column.extra?.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <p className={styles.footerNote}>{note}</p>
    </footer>
  );
}
