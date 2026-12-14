import { formatUsd } from "@/lib/format";
import table from "./DataTable.module.css";

/** A dollar gain or loss for a table cell: green with a plus, red with a minus, grey at zero; `missing` when there is no figure. */
export function SignedUsd({ value, missing = "Unknown" }: { value: number | null; missing?: string }) {
  if (value === null) return <span className={table.muted}>{missing}</span>;
  if (value === 0) return <span className={table.muted}>{formatUsd(0)}</span>;
  return <span className={value >= 0 ? table.up : table.down}>{(value >= 0 ? "+" : "") + formatUsd(value)}</span>;
}
