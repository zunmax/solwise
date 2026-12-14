import Image from "next/image";
import type { CSSProperties } from "react";
import { OwlMark } from "@/components/shell/OwlMark";
import styles from "./Landing.module.css";

/** The receipt's torn bottom edge: a row of small teeth, as a clip-path polygon across the full width. */
const TEETH = 28;
const tornEdge = `polygon(0 0, 100% 0, ${Array.from({ length: TEETH * 2 + 1 }, (_, index) => `${100 - (index * 100) / (TEETH * 2)}% calc(100% - ${index % 2 ? 0 : 10}px)`).join(", ")})`;

/**
 * Where the numbers come from, as a receipt: each line prints in turn with a tick drawn beside it and a dotted leader
 * to its value, then the total and a stamp. It plays as it scrolls in and resets once it leaves through the bottom. */
export function TrustReceipt({ rows }: { rows: { key: string; value: string; text: string }[] }) {
  return (
    <div className={styles.receipt} data-reveal style={{ clipPath: tornEdge }}>
      <div className={styles.receiptHead}>
        <span className={styles.receiptBrand}>
          <OwlMark size={22} />
          solwise
        </span>
        <span>Data receipt</span>
      </div>
      <ol className={styles.receiptRows}>
        {rows.map((row, index) => (
          <li key={row.key} style={{ "--row": index } as CSSProperties}>
            <span className={styles.receiptLine}>
              <svg className={styles.tick} viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10.5l4 4 8-9" />
              </svg>
              <span>{row.key}</span>
              <i className={styles.leader} aria-hidden="true" />
              <b>
                {index === 0 && <Image src="/brand/coingecko-symbol.svg" alt="" width={18} height={18} unoptimized />}
                {row.value}
              </b>
            </span>
            <p>{row.text}</p>
          </li>
        ))}
      </ol>
      <div className={styles.receiptTotal} style={{ "--row": rows.length } as CSSProperties}>
        <span>Signatures asked for</span>
        <i className={styles.leader} aria-hidden="true" />
        <b className="tabular">0</b>
      </div>
      <span className={styles.stamp}>Nothing to sign</span>
    </div>
  );
}
