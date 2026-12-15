import type { Metadata } from "next";
import { THEME_SCRIPT } from "@/components/shell/themeScript";
import { FONT_CLASSES } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Solwise", template: "%s · Solwise" },
  description: "Every yield on Solana with its risk beside it: safety scores, exits, fees and plain-word lessons, from CoinGecko and Solana data.",
};

/**
 * The landing page sits straight on this; the section pages add the app's sidebar and sheet in `(app)/layout.tsx`.
 * The head script sets the theme before the first paint and so changes <html> before React hydrates it. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={FONT_CLASSES} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
