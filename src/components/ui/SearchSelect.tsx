"use client";

import { Combobox } from "@base-ui/react/combobox";
import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import { Badge } from "@/components/dashboard/Badge";
import type { Tone } from "@/lib/tone";
import { Icon } from "@/components/icons/Icon";
import type { LinkOption } from "./LinkSelect";
import styles from "./SentenceToken.module.css";
import { useClothDrop } from "./useClothDrop";

/** `figure` is a bold number, `badge` a coloured tag and `quiet` muted text. A `phoneHidden` column is left out of a narrow pop-up, as on phones. */
export type SelectColumn = { label: string; look: "figure" | "badge" | "quiet"; sorted?: true; phoneHidden?: true };

/** `label` is how the choice reads in the sentence and what the search matches; a row shows `name` and `detail` instead
when given. `cells` follow the select's columns in order. */
export type SearchOption = LinkOption & { name?: string; detail?: string; cells?: { text: string; tone?: Tone }[] };

const COLUMN_WIDTHS: Record<SelectColumn["look"], string> = { figure: "72px", badge: "92px", quiet: "88px" };
const LOOK_CLASSES: Record<SelectColumn["look"], string | undefined> = { figure: styles.figure, badge: undefined, quiet: styles.quiet };

const template = (columns: SelectColumn[]) => ["minmax(0, 1fr)", ...columns.map((column) => COLUMN_WIDTHS[column.look])].join(" ");
const classes = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

/** A choice in a planner sentence with too many options to scan: a search box, then the options as table rows with
`columns` beside each name. Choosing one opens its link, so the choice lives in the URL. */
export function SearchSelect({ label, options, selected, columns = [] }: { label: string; options: SearchOption[]; selected: string; columns?: SelectColumn[] }) {
  const router = useRouter();
  const current = options.find((option) => option.id === selected) ?? options[0];
  /** Set on each row rather than the popup: the cloth's picture of the popup drops the popup's own inline style. */
  const grid = { "--columns": template(columns), "--phone-columns": template(columns.filter((column) => !column.phoneHidden)) } as CSSProperties;
  const { root, stage, canvas, body, inner, actionsRef, onOpenChange, land } = useClothDrop();

  return (
    <Combobox.Root
      actionsRef={actionsRef}
      onOpenChange={onOpenChange}
      onInputValueChange={land}
      items={options}
      value={current}
      itemToStringLabel={(option: SearchOption) => option.label}
      isItemEqualToValue={(option: SearchOption, value: SearchOption) => option.id === value.id}
      onItemHighlighted={(option: SearchOption | undefined) => option && router.prefetch(option.href)}
      onValueChange={(option: SearchOption | null) => {
        if (option && option.id !== current.id) router.push(option.href);
      }}
    >
      <Combobox.Trigger className={styles.token} aria-label={`${label}: ${current.label}`}>
        {current.label}
        <Icon name="ChevronDown" size={14} className={styles.chevron} />
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner className={styles.positioner} align="start" sideOffset={6}>
          <div ref={root} className={styles.drop}>
            <div ref={stage} className={styles.cloth} aria-hidden>
              <canvas ref={canvas} />
            </div>
            <Combobox.Popup ref={body} className={classes(styles.popup, styles.table, columns.length > 0 && styles.wide)} aria-label={label}>
              <div ref={inner} className={styles.tableContent}>
                <label className={styles.search}>
                  <Icon name="Search" size={16} />
                  <Combobox.Input placeholder={`Search ${options.length} ${options.length === 1 ? "option" : "options"}`} aria-label={`Search ${label.toLowerCase()}`} />
                </label>
                {columns.length > 0 && (
                  <div className={classes(styles.head, styles.cells)} style={grid} aria-hidden>
                    <span>Option</span>
                    {columns.map((column) => (
                      <span key={column.label} className={classes(column.phoneHidden && styles.phoneHidden, column.sorted && styles.sorted)}>
                        {column.sorted ? `${column.label} ↓` : column.label}
                      </span>
                    ))}
                  </div>
                )}
                <Combobox.Empty>
                  <div className={styles.noMatch}>
                    <Icon name="Search" size={18} />
                    No option matches
                  </div>
                </Combobox.Empty>
                <Combobox.List className={classes(styles.rows, "scroll-list")}>
                  {(option: SearchOption) => (
                    <Combobox.Item key={option.id} value={option} className={classes(styles.row, styles.cells)} style={grid}>
                      <span className={styles.name}>
                        {option.name ?? option.label}
                        {option.detail && <small>{option.detail}</small>}
                      </span>
                      {columns.map((column, at) => {
                        const cell = option.cells?.[at];
                        return (
                          <span key={column.label} className={classes(LOOK_CLASSES[column.look], column.phoneHidden && styles.phoneHidden, "tabular")}>
                            {cell && column.look === "badge" ? (
                              <Badge tone={cell.tone ?? "neutral"} square>
                                {cell.text}
                              </Badge>
                            ) : (
                              cell?.text
                            )}
                          </span>
                        );
                      })}
                    </Combobox.Item>
                  )}
                </Combobox.List>
              </div>
            </Combobox.Popup>
          </div>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
