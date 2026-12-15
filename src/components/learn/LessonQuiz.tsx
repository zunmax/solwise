"use client";

import { useState } from "react";
import { Icon } from "@/components/icons/Icon";
import type { Question } from "@/lib/learn/types";
import styles from "./LessonQuiz.module.css";

const LETTERS = "ABCD";

/** Quick questions with feedback straight away: a pick shows the right answer and why, whether it was right or not. */
export function LessonQuiz({ questions }: { questions: Question[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = picked.filter((choice) => choice !== null).length;
  const right = picked.filter((choice, index) => choice === questions[index].answer).length;

  return (
    <div className={styles.quiz}>
      <div className={styles.questions}>
        {questions.map((item, index) => {
          const choice = picked[index];
          return (
            <fieldset key={item.question} className={styles.card}>
              <legend className={styles.question}>
                <span className={styles.number}>{index + 1}</span>
                {item.question}
              </legend>
              <div className={styles.options}>
                {item.options.map((option, optionIndex) => {
                  const state = choice === null ? "" : optionIndex === item.answer ? styles.right : optionIndex === choice ? styles.wrong : styles.faded;
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`${styles.option} ${state}`}
                      disabled={choice !== null}
                      onClick={() => setPicked((current) => current.map((value, i) => (i === index ? optionIndex : value)))}
                    >
                      <span className={styles.letter}>{LETTERS[optionIndex]}</span>
                      {option}
                      {choice !== null && optionIndex === item.answer && <Icon name="Check" size={16} className={styles.tick} />}
                    </button>
                  );
                })}
              </div>
              <p className={styles.feedback} aria-live="polite">
                {choice !== null && (
                  <>
                    <strong className={choice === item.answer ? styles.yes : styles.no}>{choice === item.answer ? "Right!" : "Not quite."}</strong> {item.why}
                  </>
                )}
              </p>
            </fieldset>
          );
        })}
      </div>
      <div className={styles.score}>
        <span>{answered === questions.length ? `You got ${right} of ${questions.length} right.` : `${answered} of ${questions.length} answered`}</span>
        {answered === questions.length && (
          <button type="button" className={styles.again} onClick={() => setPicked(questions.map(() => null))}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
