"use client";

import { Popover } from "@base-ui/react/popover";
import Form from "next/form";
import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import styles from "./AmountSelect.module.css";
import sentence from "./SentenceToken.module.css";
import { useClothDrop } from "./useClothDrop";

type AmountPreset = { label: string; href: string; active: boolean };

type Props = {
  /** Names the amount, such as "Deposit". */
  label: string;
  /** The amount as the sentence shows it, such as "$10,000". */
  display: string;
  presets: AmountPreset[];
  /** A box for any other amount, sent as `name` to `path` with the page's other settings in `keep`. */
  field: { path: string; name: string; value: number; min: number; max: number; prefix?: string; suffix?: string; keep: Record<string, string> };
};

/** An amount in a planner sentence: preset links for common values and a box for any other, committed with Enter or
the button. Every value is a plain navigation, so it stays in the URL and can be shared. */
export function AmountSelect({ label, display, presets, field }: Props) {
  const { root, stage, canvas, body, inner, actionsRef, onOpenChange } = useClothDrop();
  return (
    <Popover.Root actionsRef={actionsRef} onOpenChange={onOpenChange}>
      <Popover.Trigger className={sentence.token} aria-label={`${label}: ${display}`}>
        {display}
        <Icon name="ChevronDown" size={14} className={sentence.chevron} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner className={sentence.positioner} align="start" sideOffset={6}>
          <div ref={root} className={sentence.drop}>
            <div ref={stage} className={sentence.cloth} aria-hidden>
              <canvas ref={canvas} />
            </div>
            <Popover.Popup ref={body} className={sentence.popup}>
              <div ref={inner} className={`${styles.panel} scroll-list`}>
                <Popover.Title className={styles.label}>{label}</Popover.Title>
                <div className={styles.presets}>
                  {presets.map((preset) => (
                    <Link key={preset.label} href={preset.href} className={styles.preset} aria-current={preset.active ? "true" : undefined}>
                      {preset.label}
                    </Link>
                  ))}
                </div>
                <Form action={field.path} className={styles.form}>
                  {Object.entries(field.keep).map(([name, value]) => (
                    <input key={name} type="hidden" name={name} value={value} />
                  ))}
                  <label className={styles.box}>
                    {field.prefix}
                    <input
                      className={`${styles.input} tabular`}
                      type="number"
                      name={field.name}
                      defaultValue={field.value}
                      min={field.min}
                      max={field.max}
                      step="any"
                      inputMode="decimal"
                      aria-label={`Other ${label.toLowerCase()}`}
                    />
                    {field.suffix}
                  </label>
                  <button type="submit" className={styles.apply}>
                    Use
                  </button>
                </Form>
              </div>
            </Popover.Popup>
          </div>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
