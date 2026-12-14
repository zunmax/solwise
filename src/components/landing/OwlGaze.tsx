"use client";

import { useEffect } from "react";

/** Pupils reach their full offset once the pointer is this far from the owl, in px; closer, they turn less. */
const FULL_TURN_PX = 140;

/**
 * Every owl on the page (`[data-gaze]`) looks at the pointer: Sol in the hub, on the cards and in the pile. Positions are
 * read once per frame, on pointer moves and scrolls, and only for owls on screen. Screens without a mouse leave the eyes
 * looking ahead. */
export function OwlGaze() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    const update = () => {
      frame = 0;
      if (!pointer) return;
      const owls = [...document.querySelectorAll<SVGElement>("[data-gaze]")];
      const boxes = owls.map((owl) => owl.getBoundingClientRect());
      owls.forEach((owl, index) => {
        const box = boxes[index];
        if (box.bottom < 0 || box.top > innerHeight) return;
        const dx = pointer!.x - (box.left + box.width / 2);
        const dy = pointer!.y - (box.top + box.height / 2);
        const distance = Math.max(1, Math.hypot(dx, dy));
        const turn = Math.min(1, distance / FULL_TURN_PX);
        owl.style.setProperty("--look-x", ((dx / distance) * turn).toFixed(2));
        owl.style.setProperty("--look-y", ((dy / distance) * turn).toFixed(2));
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const move = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("scroll", schedule, { passive: true });
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
