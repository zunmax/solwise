import type { ReactNode } from "react";
import { WelcomeDialog } from "@/components/learn/WelcomeDialog";
import { Sidebar } from "./Sidebar";
import styles from "./AppShell.module.css";

/** The app around every section page: the sidebar, the white sheet the page sits on, and the first-visit question. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      {/** Base UI needs its own stacking context here, so menus opened in a portal always sit above the page. */}
      <div className={styles.app}>
        <Sidebar />
        <main className={styles.main}>
          <div className={styles.content}>{children}</div>
        </main>
      </div>
      <WelcomeDialog />
    </>
  );
}
