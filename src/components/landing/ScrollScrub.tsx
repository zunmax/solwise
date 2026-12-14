"use client";

import { useEffect } from "react";

/** By default an element is fully in once its top has risen to this share of the screen's height. */
const DEFAULT_END = 0.3;

/**
 * Scroll-linked motion: every `[data-scrub]` element gets `--p`, its progress from 0, as its top enters at the bottom of
 * the screen, to 1, once its top reaches `data-scrub="end"` (a share of the screen's height, 0.3 if not given). Its CSS
 * turns `--p` into movement, so the motion follows the scroll exactly, forward going down and backward going up. Without
 * this script, or with reduced motion, `--p` stays unset and the CSS falls back to the finished state. */
export function ScrollScrub() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = [...document.querySelectorAll<HTMLElement>("[data-scrub]")];
    const ends = elements.map((element) => Number(element.dataset.scrub) || DEFAULT_END);
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = innerHeight;
      const tops = elements.map((element) => element.getBoundingClientRect().top);
      elements.forEach((element, index) => {
        const progress = Math.min(1, Math.max(0, (height - tops[index]) / (height * (1 - ends[index]))));
        const value = progress.toFixed(3);
        if (element.style.getPropertyValue("--p") !== value) element.style.setProperty("--p", value);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
