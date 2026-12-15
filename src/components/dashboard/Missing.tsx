import table from "./DataTable.module.css";

/** A table cell's word for a figure that is not known, such as "Unknown" or "No price", in muted text. */
export function Missing({ children }: { children: string }) {
  return <span className={table.muted}>{children}</span>;
}
