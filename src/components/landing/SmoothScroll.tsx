"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Smooth scrolling for the landing page only (Lenis). It eases wheel scrolling, glides to `#section` links, pauses while
 * the menu locks the page (`autoToggle` follows the page's overflow), and scrolls 1:1 with reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, anchors: true, autoToggle: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
