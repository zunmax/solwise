"use client";

import { EmptyState } from "@/components/dashboard/EmptyState";
import { Panel } from "@/components/dashboard/Panel";
import styles from "@/components/shell/ProblemPanel.module.css";
import { THEME_SCRIPT } from "@/components/shell/themeScript";
import button from "@/components/ui/Button.module.css";
import { FONT_CLASSES } from "./fonts";
import "./globals.css";

/** Replaces the root layout when it fails itself, so it brings the document, fonts, styles and theme the layout would. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className={FONT_CLASSES} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <main className={styles.page}>
          <Panel icon="AlertTriangleBulk" title="Solwise could not load this page">
            <EmptyState
              icon="AlertTriangleBulk"
              action={
                <button type="button" className={button.accent} onClick={() => retry()}>
                  Try again
                </button>
              }
            >
              Something went wrong while opening the page.
            </EmptyState>
          </Panel>
        </main>
      </body>
    </html>
  );
}
