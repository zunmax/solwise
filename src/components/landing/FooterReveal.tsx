"use client";

import { useEffect } from "react";

/** Pins the footer to the bottom of the screen (`data-pinned`), so the content slides up off it, only while the whole
footer fits on the screen; a taller footer would keep its top hidden under the content, so it scrolls in normally.
Checks again whenever the screen or the footer resizes. */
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
