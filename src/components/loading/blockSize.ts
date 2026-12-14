import type { CSSProperties } from "react";
import styles from "./BlockSize.module.css";

/**
 * The size a loading block keeps from its loader to its content, so nothing grows or shrinks when the data lands.
 * - `fixed`: exactly `height`; tables and lists inside fill it and scroll.
 * - `fill`: at least `height`, and stretches with its row, as beside a taller neighbour.
 * - `grow`: at least `height`, for content whose length cannot be known, such as a wallet's loans.
 * `phoneHeight` applies at phone widths, where the charts draw a shorter plot. */
export type BlockSize = { height: number; phoneHeight?: number; fit?: "fixed" | "fill" | "grow" };

export function blockSize({ height, phoneHeight, fit = "fixed" }: BlockSize): { className: string; style: CSSProperties } {
  return {
    className: styles[fit],
    style: { "--block-height": `${height}px`, "--block-height-phone": `${phoneHeight ?? height}px` } as CSSProperties,
  };
}
