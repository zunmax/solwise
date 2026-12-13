"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useStages } from "@/components/loading/Stages";
import { updatePrefs, useLearnPrefs } from "./learnPrefs";
import { onReplayTour, setCurrentTour } from "./tourStore";
import styles from "./PageTour.module.css";

/** `target` matches a `data-tour` attribute on the page. */
export type TourStep = { target: string; title: string; text: string };

type Box = { top: number; left: number; width: number; height: number };

/** Space kept between the outline and the element, and between the outline and the step card. */
const PAD = 6;
const GAP = 12;
/** The step card goes below or above the outline when this much room is free; otherwise it sits at the screen's foot. */
const TIP_ROOM = 230;
const START_DELAY_MS = 600;

const findTarget = (target: string) => document.querySelector<HTMLElement>(`[data-tour="${target}"]`);

/** On a phone the sidebar sits off screen in its drawer, so its links cannot be shown. */
function isVisible(target: string) {
  const rect = findTarget(target)?.getBoundingClientRect();
  return Boolean(rect && rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth);
}

/**
 * A page's guided tour: a marching-ants outline moves from part to part with a step card beside it. It starts by itself
 * once the page's data has loaded, for visitors with tours on who have not finished or skipped this page's tour, and
 * the sidebar can replay it at any time. Steps whose element is not on the page are left out. */
export function PageTour({ id, steps }: { id: string; steps: TourStep[] }) {
  const prefs = useLearnPrefs();
  const stages = useStages();
  const settled = !stages || stages.stages.every((stage) => stages.outcomes[stage.id]);
  const [run, setRun] = useState<{ steps: TourStep[]; index: number } | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const autoStarted = useRef(false);
  const nextButton = useRef<HTMLButtonElement>(null);

  const start = useCallback(() => {
    const present = steps.filter((step) => isVisible(step.target));
    if (present.length) setRun({ steps: present, index: 0 });
  }, [steps]);

  const close = useCallback(
    (skipAll: boolean) => {
      setRun(null);
      setBox(null);
      updatePrefs((current) => ({
        toursSeen: current.toursSeen.includes(id) ? current.toursSeen : [...current.toursSeen, id],
        ...(skipAll ? { tours: false } : {}),
      }));
    },
    [id],
  );

  useEffect(() => {
    setCurrentTour(id);
    return () => setCurrentTour(null);
  }, [id]);

  useEffect(() => onReplayTour(start), [start]);

  const wanted = Boolean(prefs?.role && prefs.tours && !prefs.toursSeen.includes(id));
  useEffect(() => {
    if (!wanted || !settled || autoStarted.current) return;
    const timer = setTimeout(() => {
      autoStarted.current = true;
      start();
    }, START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [wanted, settled, start]);

  const step = run ? run.steps[run.index] : null;

  /** Brings the element into view, then follows it every frame, as scrolling and late content move it. */
  useEffect(() => {
    if (!step) return;
    const element = findTarget(step.target);
    if (!element) return;
    const tall = element.getBoundingClientRect().height > window.innerHeight * 0.6;
    element.scrollIntoView({ block: tall ? "start" : "center", behavior: "smooth" });
    let frame = 0;
    let last = "";
    const follow = () => {
      const rect = element.getBoundingClientRect();
      const key = `${rect.top} ${rect.left} ${rect.width} ${rect.height}`;
      if (key !== last) {
        last = key;
        setBox({ top: rect.top, left: rect.left, width: rect.width, height: rect.height });
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    nextButton.current?.focus({ preventScroll: true });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (!run) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [run, close]);

  if (!run || !step || !box) return null;

  const width = window.innerWidth;
  const height = window.innerHeight;
  const tipWidth = Math.min(340, width - 24);
  const spot = { top: box.top - PAD, left: box.left - PAD, width: box.width + PAD * 2, height: box.height + PAD * 2 };
  const below = height - (spot.top + spot.height);
  const place = below >= TIP_ROOM ? { top: spot.top + spot.height + GAP } : spot.top >= TIP_ROOM ? { bottom: height - spot.top + GAP } : { bottom: 12 };
  const left = Math.min(Math.max(12, spot.left), width - tipWidth - 12);
  const isLast = run.index === run.steps.length - 1;

  return createPortal(
    <>
      <div className={styles.spot} style={spot} aria-hidden="true" />
      <div className={styles.tip} style={{ ...place, left, width: tipWidth }} role="dialog" aria-labelledby="tour-title" aria-describedby="tour-text">
        <p className={styles.count}>
          Step {run.index + 1} of {run.steps.length}
        </p>
        <h2 id="tour-title" className={styles.title}>
          {step.title}
        </h2>
        <p id="tour-text" className={styles.text}>
          {step.text}
        </p>
        <div className={styles.footer}>
          <span className={styles.dots} aria-hidden="true">
            {run.steps.map((item, index) => (
              <span key={item.target} className={index === run.index ? `${styles.dot} ${styles.dotOn}` : styles.dot} />
            ))}
          </span>
          {run.index > 0 && (
            <button type="button" className={styles.back} onClick={() => setRun({ ...run, index: run.index - 1 })}>
              Back
            </button>
          )}
          <button ref={nextButton} type="button" className={styles.next} onClick={() => (isLast ? close(false) : setRun({ ...run, index: run.index + 1 }))}>
            {isLast ? "Done" : "Next"}
          </button>
        </div>
        <div className={styles.skips}>
          <button type="button" onClick={() => close(false)}>
            Skip this page
          </button>
          <button type="button" onClick={() => close(true)}>
            Skip all tours
          </button>
        </div>
      </div>
    </>,
    document.body,
  );
}
