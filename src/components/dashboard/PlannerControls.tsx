import Form from "next/form";
import Link from "next/link";
import styles from "./PlannerControls.module.css";

type Choice = { id: string; label: string };

/**
 * Chips that switch the item a section shows, keeping the other settings in the URL, and an optional form for
 * numeric settings. Both are plain navigations, so every setting can be shared as a link. */
export function PlannerControls({
  path,
  param,
  choices,
  selected,
  keep,
  fields = [],
}: {
  path: string;
  param: string;
  choices: readonly Choice[];
  selected: string;
  keep: Record<string, string>;
  fields?: { name: string; label: string; value: number; min: number; max: number; step: number; suffix: string }[];
}) {
  return (
    <div className={styles.controls}>
      <nav className={styles.chips} aria-label="Choose">
        {choices.map((choice) => (
          <Link
            key={choice.id}
            href={{ pathname: path, query: { ...keep, [param]: choice.id } }}
            className={choice.id === selected ? `${styles.chip} ${styles.selected}` : styles.chip}
            aria-current={choice.id === selected ? "page" : undefined}
          >
            {choice.label}
          </Link>
        ))}
      </nav>
      {fields.length > 0 && (
        <Form action={path} className={styles.form}>
          <input type="hidden" name={param} value={selected} />
          {fields.map((field) => (
            <label key={field.name} className={styles.field}>
              <span>{field.label}</span>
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
          <button type="submit" className={styles.apply}>
            Update
          </button>
        </Form>
      )}
    </div>
  );
}
