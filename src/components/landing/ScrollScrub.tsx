"use client";

import { useEffect } from "react";

/** By default an element is fully in once its top has risen to this share of the screen's height. */
const DEFAULT_END = 0.3;
/** An element whose centre is within this share of its parent's width from the parent's centre counts as centred. */
const CENTRED = 0.1;

/**
 * Gives each `[data-scrub-side]` element `--side`, the side it comes in from: -1 left of its parent's centre, 1 right of
 * it, and centred ones alternate, starting from the left. It reads the layout as it is, so it suits every screen width;
 * the element itself must not move, so its CSS moves what is inside it. */
function measureSides(elements: HTMLElement[]) {
  const centred = new Map<Element, number>();
  for (const element of elements) {
    const parent = element.parentElement!;
    const box = element.getBoundingClientRect();
    const frame = parent.getBoundingClientRect();
    const offset = (box.left + box.width / 2 - (frame.left + frame.width / 2)) / frame.width;
    let side = Math.sign(offset);
    if (Math.abs(offset) <= CENTRED) {
      const count = centred.get(parent) ?? 0;
      centred.set(parent, count + 1);
      side = count % 2 ? 1 : -1;
    }
    element.style.setProperty("--side", String(side));
  }
}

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
    const sided = elements.filter((element) => element.hasAttribute("data-scrub-side"));
    let sidesStale = true;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (sidesStale) measureSides(sided);
      sidesStale = false;
      const height = innerHeight;
      const scrollLeft = document.documentElement.scrollHeight - height - scrollY;
      const tops = elements.map((element) => element.getBoundingClientRect().top);
      elements.forEach((element, index) => {
        /** Near the page's end the top may never rise to its end line; then the line is as high as the top can get. */
        const endLine = Math.max(height * ends[index], tops[index] - scrollLeft);
        const span = height - endLine;
        const progress = span <= 0 ? 1 : Math.min(1, Math.max(0, (height - tops[index]) / span));
        const value = progress.toFixed(3);
        if (element.style.getPropertyValue("--p") !== value) element.style.setProperty("--p", value);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      sidesStale = true;
      schedule();
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
