import { changeDirection, formatPercent } from "@/lib/format";
import table from "./DataTable.module.css";

const DIRECTION_CLASS = { up: table.up, down: table.down, flat: table.muted };

/** A signed percent change for a table cell: green up, red down, grey when it prints as 0.00%. */
export function Change({ value }: { value: number | null }) {
  if (value === null) return <span className={table.muted}>None</span>;
  return <span className={DIRECTION_CLASS[changeDirection(value)]}>{formatPercent(value, true)}</span>;
}
