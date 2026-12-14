"use client";

import { useEffect, useRef } from "react";
import { tokenRgb } from "@/components/ui/animationLoop";
import { Dither } from "@/vendor/fabric-kit/dither";
import { PointerField } from "./pointerField";
import styles from "./Landing.module.css";

/** One dot every 8 CSS px, drawn as 4px squares: 2 picture pixels per cell, scaled up without smoothing. */
const PITCH = 8;
/** The trail spreads 7 cells, about 56px, round the pointer's path. */
const TRAIL_REACH = 7;

const pack = ([r, g, b]: [number, number, number]) => (255 << 24) | (b << 16) | (g << 8) | r;

/**
 * The rest of the page's dither: empty until the mouse moves, then a trail of brand-green dots behind the pointer that
 * thins out in dither order as it fades. A click sends a ring out. It sits behind the page's cards, so it shows
 * in the space between them. Only on screens with a mouse, and never with reduced motion. Its loop stops once the trail is gone. */
export function CursorTrail() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    const pointer = new PointerField(TRAIL_REACH);
    let image: ImageData;
    let frame = 0;
    let color = 0;
    const recolor = () => {
      color = pack(tokenRgb(element, "--brand"));
    };

    const size = () => {
      const cols = Math.ceil(innerWidth / PITCH);
      const rows = Math.ceil(innerHeight / PITCH);
      element.width = cols * 2;
      element.height = rows * 2;
      image = context.createImageData(element.width, element.height);
      pointer.resize(cols, rows);
    };

    const draw = (now: number) => {
      const busy = pointer.step(now);
      const { cols, rows } = pointer;
      const pixels = new Uint32Array(image.data.buffer);
      pixels.fill(0);
      if (busy) {
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            if (pointer.at(x, y, now) > Dither.at(x, y)) pixels[y * 2 * element.width + x * 2] = color;
          }
        }
      }
      context.putImageData(image, 0, 0);
      frame = busy ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.move(event.clientX / PITCH, event.clientY / PITCH);
      wake();
    };
    const click = (event: PointerEvent) => {
      pointer.tap(event.clientX / PITCH, event.clientY / PITCH, performance.now());
      wake();
    };
    const leave = () => pointer.leave();

    recolor();
    size();
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", recolor);
    addEventListener("resize", size);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", click, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      scheme.removeEventListener("change", recolor);
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", click);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvas} className={styles.trail} aria-hidden="true" />;
}
