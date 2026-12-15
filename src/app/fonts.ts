import { Plus_Jakarta_Sans, Sora } from "next/font/google";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
/** Only the Solwise wordmark uses Sora. */
const brand = Sora({ subsets: ["latin"], weight: "800", variable: "--font-brand", display: "swap" });

/** The classes that define `--font-sans` and `--font-brand`, for the <html> of every root document. */
export const FONT_CLASSES = `${sans.variable} ${brand.variable}`;
