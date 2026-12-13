"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons/Icon";
import type { Practice } from "@/lib/learn/types";
import styles from "./HintLadder.module.css";

type NumberAnswer = Extract<Practice["answer"], { kind: "number" }>;

const PREFIX: Record<NumberAnswer["unit"], string> = { $: "$", $M: "$", $B: "$", "%": "", SOL: "", "": "" };
const SUFFIX: Record<NumberAnswer["unit"], string> = { $: "", $M: "M", $B: "B", "%": "%", SOL: "SOL", "": "" };
/** Someone may type a figure in millions or billions out in full; answers in those units are read back at that scale. */
const SCALE: Partial<Record<NumberAnswer["unit"], number>> = { $M: 1e6, $B: 1e9 };

/** Reads "$530", "530", "530.00", "8M" or "8,000,000" as a number in the answer's unit. Null when it is not a number. */
function readNumber(text: string, unit: NumberAnswer["unit"]): number | null {
  const cleaned = text.replace(/[$,%\s]/g, "").replace(/sol$/i, "").replace(/[mb]$/i, "");
  if (!cleaned || !/^-?\d*\.?\d+$/.test(cleaned)) return null;
  const value = Number(cleaned);
  const scale = SCALE[unit];
  return scale && Math.abs(value) >= scale / 10 ? value / scale : value;
}

const matches = (value: number, target: number) => Math.abs(value - target) <= Math.max(0.01, Math.abs(target) * 0.001);

/**
 * A practice problem with a ladder of three hints, opened one at a time, and the worked answer at the end. A common
 * slip gets a message about the step that was missed. */
export function HintLadder({ practice }: { practice: Practice }) {
  const [opened, setOpened] = useState(0);
  const [text, setText] = useState("");
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<{ correct: boolean; message: string } | null>(null);
  const [revealed, setRevealed] = useState(false);
  const { answer } = practice;

  function judge(correct: boolean, slip?: string) {
    setTries((count) => count + 1);
    setResult(correct ? { correct, message: practice.solution } : { correct, message: slip ?? "Not yet. Open a hint and try again." });
  }

  function checkNumber(event: FormEvent) {
    event.preventDefault();
    if (answer.kind !== "number") return;
    const value = readNumber(text, answer.unit);
    if (value === null) {
      setResult({ correct: false, message: "Type a number, such as 530." });
      return;
    }
    judge(matches(value, answer.value), practice.nearMiss?.find((slip) => matches(value, slip.value))?.message);
  }

  const solved = result?.correct ?? false;
  const canReveal = !solved && !revealed && (opened === practice.hints.length || tries >= 2);

  return (
    <div className={styles.ladder}>
      <div className={styles.problem}>
        <p className={styles.question}>{practice.question}</p>
        {answer.kind === "number" ? (
          <form className={styles.answer} onSubmit={checkNumber}>
            <label className={styles.field}>
              {PREFIX[answer.unit] && <span className={styles.unit}>{PREFIX[answer.unit]}</span>}
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                inputMode="decimal"
                autoComplete="off"
                aria-label="Your answer"
                disabled={solved}
              />
              {SUFFIX[answer.unit] && <span className={styles.unit}>{SUFFIX[answer.unit]}</span>}
            </label>
            <button type="submit" className={styles.check} disabled={solved}>
              Check
            </button>
          </form>
        ) : (
          <div className={styles.choices}>
            {answer.options.map((option, index) => (
              <button key={option} type="button" className={styles.choice} disabled={solved} onClick={() => judge(index === answer.answer)}>
                {option}
              </button>
            ))}
          </div>
        )}
        <p className={styles.result} aria-live="polite">
          {result && (
            <>
              <strong className={result.correct ? styles.yes : styles.no}>{result.correct ? "Correct!" : "Not quite."}</strong> {result.message}
            </>
          )}
        </p>
      </div>
      <ol className={styles.hints}>
        {practice.hints.map((hint, index) => {
          const open = index < opened;
          return (
            <li key={hint} className={open ? `${styles.hint} ${styles.open}` : styles.hint}>
              <button type="button" className={styles.hintButton} disabled={open || index !== opened} onClick={() => setOpened(index + 1)} aria-expanded={open}>
                <span className={styles.step}>{index + 1}</span>
                Hint {index + 1}
                {!open && <Icon name="ChevronRight" size={14} className={styles.chevron} />}
              </button>
              <div className={styles.hintBody}>
                <p>{hint}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {(canReveal || revealed) && (
        <div className={styles.solution}>
          {revealed ? (
            <p>
              <strong>Answer:</strong> {practice.solution}
            </p>
          ) : (
            <button type="button" className={styles.reveal} onClick={() => setRevealed(true)}>
              Show the answer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
