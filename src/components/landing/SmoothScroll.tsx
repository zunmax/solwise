"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Smooth scrolling for the landing page only (Lenis). It eases wheel scrolling, glides to `#section` links, and scrolls
 * 1:1 with reduced motion. While the opening card covers the page, scrolling waits, so the page is at its top when the
 * card lifts; the card's slide-up is its only animation, and if it has already ended scrolling starts at once. */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    const [exit] = document.querySelector("[data-opening]")?.getAnimations() ?? [];
    let active = true;
    if (exit) {
      lenis.stop();
      exit.finished.then(
        () => active && lenis.start(),
        () => active && lenis.start(),
      );
    }
    return () => {
      active = false;
      lenis.destroy();
    };
  }, []);
  return null;
}
