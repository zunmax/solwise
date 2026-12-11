import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bagcheck",
  description: "Check a Solana wallet for stablecoin, loan and exit risks.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
