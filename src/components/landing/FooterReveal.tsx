"use client";

import { useEffect } from "react";

/**
 * Lets the footer wait pinned to the bottom of the screen, so the page's content slides up off it, only while the whole
 * footer fits on the screen; a taller footer, as on a small phone or one held sideways, would keep its top hidden under
 * the content, so it scrolls in normally instead. It marks the page's footer with `data-pinned` and checks again on
 * every resize of the screen or the footer. */
export function FooterReveal() {
  useEffect(() => {
    const footer = document.querySelector<HTMLElement>("main + footer");
    if (!footer) return;
    const fit = () => footer.toggleAttribute("data-pinned", footer.offsetHeight <= innerHeight);
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(footer);
    addEventListener("resize", fit);
    return () => {
      resize.disconnect();
      removeEventListener("resize", fit);
    };
  }, []);
  return null;
}
