"use client";

import { useEffect } from "react";
import styles from "./Landing.module.css";

/**
 * Turns on the landing page's scroll reveals, both ways: each `[data-reveal]` block plays its entrance as it scrolls
 * into view and resets once it has left through the bottom of the screen, that is when the reader scrolls back up past
 * it, so it plays again on the way down. It marks the page first, so without this script, or with reduced motion, every
 * block simply shows. */
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const page = document.querySelector<HTMLElement>(`.${styles.page}`);
    if (!page) return;
    const blocks = [...page.querySelectorAll("[data-reveal]")];
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.15) entry.target.classList.add(styles.shown);
          else if (!entry.isIntersecting && entry.boundingClientRect.top > (entry.rootBounds?.bottom ?? innerHeight)) entry.target.classList.remove(styles.shown);
        }),
      { threshold: [0, 0.15] },
    );
    /** Blocks already on screen show at once rather than hide and rise. */
    blocks.forEach((block) => {
      if (block.getBoundingClientRect().top < innerHeight) block.classList.add(styles.shown);
      observer.observe(block);
    });
    page.dataset.motion = "on";
    return () => observer.disconnect();
  }, []);
  return null;
}
