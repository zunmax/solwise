"use client";

import { useEffect, useRef } from "react";
import { Dither } from "@/vendor/fabric-kit/dither";
import { runWhileVisible, tokenRgb } from "./animationLoop";
import { PointerField } from "./pointerField";
import styles from "./Landing.module.css";

/** One dot every 4 CSS px; the canvas holds 2 pixels per dot step and is scaled up without smoothing, so dots stay hard. */
const PITCH = 4;
/** The pointer's trail spreads 11 cells, about 44px, round its path. */
const TRAIL_REACH = 11;

const pack = ([r, g, b]: [number, number, number]) => (255 << 24) | (b << 16) | (g << 8) | r;

/**
 * The hero's ground: small square dots, ordered-dithered (a 4 × 4 Bayer pattern) from a slow wave that thickens toward
 * the bottom. The pointer drags a trail of brand-green dots that thins out in dither order as it fades, and a click or
 * tap sends a ring out through the field. Solid token colours only: the dither makes every fade, not a gradient. */
export function DitherField() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    const hero = element.parentElement!;
    const pointer = new PointerField(TRAIL_REACH);
    let image: ImageData;
    let colors = { dot: 0, lit: 0 };
    const recolor = () => {
      colors = { dot: pack(tokenRgb(element, "--mint-dot")), lit: pack(tokenRgb(element, "--brand")) };
    };

    const size = () => {
      const cols = Math.ceil(element.clientWidth / PITCH);
      const rows = Math.ceil(element.clientHeight / PITCH);
      /** A detached or hidden canvas measures 0, and an empty image cannot be made; the next resize sizes it. */
      if (!cols || !rows) return;
      element.width = cols * 2;
      element.height = rows * 2;
      image = context.createImageData(element.width, element.height);
      pointer.resize(cols, rows);
    };

    const draw = (now: number) => {
      if (!image) return;
      pointer.step(now);
      const t = now / 1000;
      const { cols, rows } = pointer;
      const pixels = new Uint32Array(image.data.buffer);
      pixels.fill(0);
      for (let y = 0; y < rows; y++) {
        const depth = Math.max(0, (y / rows - 0.42) / 0.58);
        for (let x = 0; x < cols; x++) {
          const wave = depth * depth * 0.95 + 0.11 * Math.sin(x / 22 + t * 0.6) + 0.07 * Math.sin(x / 9 - t * 0.9 + y / 15);
          const threshold = Dither.at(x, y);
          const touch = pointer.at(x, y, now);
          if (touch > threshold) pixels[y * 2 * element.width + x * 2] = colors.lit;
          else if (wave > threshold) pixels[y * 2 * element.width + x * 2] = colors.dot;
        }
      }
      context.putImageData(image, 0, 0);
    };

    const cell = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      return { x: (event.clientX - box.left) / PITCH, y: (event.clientY - box.top) / PITCH };
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { x, y } = cell(event);
      pointer.move(x, y);
    };
    const tap = (event: PointerEvent) => {
      const { x, y } = cell(event);
      pointer.tap(x, y, performance.now());
    };
    const leave = () => pointer.leave();

    recolor();
    size();
    const resize = new ResizeObserver(size);
    resize.observe(element);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", recolor);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerdown", tap);
    hero.addEventListener("pointerleave", leave);
    const stop = runWhileVisible(element, draw, 30);
    return () => {
      stop();
      resize.disconnect();
      scheme.removeEventListener("change", recolor);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerdown", tap);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvas} className={styles.dither} aria-hidden="true" />;
}
