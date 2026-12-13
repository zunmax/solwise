import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { Suspense } from "react";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import styles from "./layout.module.css";
import "./globals.css";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
/** Only the Solwise wordmark uses Sora. */
const brand = Sora({ subsets: ["latin"], weight: "800", variable: "--font-brand", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Solwise", template: "%s · Solwise" },
  description: "Check a Solana wallet for stablecoin, loan and exit risks.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${brand.variable}`}>
      <body>
        {/* Base UI needs its own stacking context here, so menus opened in a portal always sit above the page. */}
        <div className={styles.app}>
          <Sidebar />
          <main className={styles.main}>
            <Suspense fallback={<div className={styles.topBarSpace} />}>
              <TopBar />
            </Suspense>
            <div className={styles.content}>{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
