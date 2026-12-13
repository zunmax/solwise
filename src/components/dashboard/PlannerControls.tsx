import Form from "next/form";
import button from "@/components/ui/Button.module.css";
import { LinkSelect } from "@/components/ui/LinkSelect";
import { SegmentedLinks } from "@/components/ui/SegmentedLinks";
import styles from "./PlannerControls.module.css";

type Choice = { id: string; label: string };

/** Up to this many choices show as a segmented control; more open from a select. */
const MAX_SEGMENTS = 4;

/**
 * Switches the item a section shows, keeping the other settings in the URL, with an optional form for numeric
 * settings. Both are plain navigations, so every setting can be shared as a link. */
export function PlannerControls({
  path,
  param,
  label,
  choices,
  selected,
  keep,
  fields = [],
  tour,
}: {
  path: string;
  param: string;
  /** Names the choice for screen readers, such as "Pair". */
  label: string;
  choices: readonly Choice[];
  selected: string;
  keep: Record<string, string>;
  fields?: { name: string; label: string; value: number; min: number; max: number; step: number; suffix: string }[];
  /** Names the controls as a step of the page's guided tour. */
  tour?: string;
}) {
  const options = choices.map((choice) => ({
    id: choice.id,
    label: choice.label,
    href: `${path}?${new URLSearchParams({ ...keep, [param]: choice.id })}`,
  }));
  return (
    <div className={styles.controls} data-tour={tour}>
      {options.length > MAX_SEGMENTS ? (
        <LinkSelect label={label} options={options} selected={selected} />
      ) : (
        <SegmentedLinks label={label} options={options} selected={selected} />
      )}
      {fields.length > 0 && (
        <Form action={path} className={styles.form}>
          <input type="hidden" name={param} value={selected} />
          {fields.map((field) => (
            <label key={field.name} className={styles.field}>
              <span className={styles.fieldLabel}>{field.label}</span>
              <span className={styles.inputWrap}>
                <input
                  className={`${styles.input} tabular`}
                  type="number"
                  name={field.name}
                  defaultValue={field.value}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                />
                <span className={styles.suffix}>{field.suffix}</span>
              </span>
            </label>
          ))}
          <button type="submit" className={button.accent}>
            Update
          </button>
        </Form>
      )}
    </div>
  );
}
