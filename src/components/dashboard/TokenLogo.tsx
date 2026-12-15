"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string | null;
  symbol: string;
  /** Width and height in pixels. */
  size: number;
  /** How many of the symbol's first letters the plain mark shows. */
  letters: number;
  className: string;
  markClassName: string;
};

/** A token's logo, or a plain mark with its first letters when it has none or the image fails to load, as an unchecked
logo on GeckoTerminal's host sometimes does. */
export function TokenLogo({ src, symbol, size, letters, className, markClassName }: Props) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className={markClassName} aria-hidden="true">
        {symbol.slice(0, letters).toUpperCase()}
      </span>
    );
  }
  return <Image className={className} src={src} alt="" width={size} height={size} onError={() => setFailed(true)} />;
}
