"use client";

import { useEffect } from "react";
import styles from "./Landing.module.css";

/**
 * Turns on the landing page's scroll reveals: each `[data-reveal]` block rises in the first time it comes into view. It
 * marks the page first, so without this script, or with reduced motion, every block simply shows. */
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const page = document.querySelector<HTMLElement>(`.${styles.page}`);
    if (!page) return;
    const blocks = [...page.querySelectorAll("[data-reveal]")];
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add(styles.shown);
          observer.unobserve(entry.target);
        }),
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
    );
    /** Blocks already on screen show at once rather than hide and rise. */
    blocks.forEach((block) => {
      if (block.getBoundingClientRect().top < innerHeight) block.classList.add(styles.shown);
      else observer.observe(block);
    });
    page.dataset.motion = "on";
    return () => observer.disconnect();
  }, []);
  return null;
}
