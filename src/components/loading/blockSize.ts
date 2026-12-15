import type { CSSProperties } from "react";
import styles from "./BlockSize.module.css";

/** The size a loading block keeps from loader to content, so nothing moves when data lands. `fixed` is exactly `height`,
and tables or lists inside scroll; `fill` is at least `height` and stretches with its row; `grow` is at least `height`, for
content of unknown length such as a wallet's loans. `phoneHeight` applies at phone widths, where charts draw shorter. */
export type BlockSize = { height: number; phoneHeight?: number; fit?: "fixed" | "fill" | "grow" };

export function blockSize({ height, phoneHeight, fit = "fixed" }: BlockSize): { className: string; style: CSSProperties } {
  return {
    className: styles[fit],
    style: { "--block-height": `${height}px`, "--block-height-phone": `${phoneHeight ?? height}px` } as CSSProperties,
  };
}
