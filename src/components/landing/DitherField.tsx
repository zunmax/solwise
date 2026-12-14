"use client";

import { useEffect, useRef } from "react";
import { Dither } from "@/vendor/fabric-kit/dither";
import { runWhileVisible, tokenRgb } from "./animationLoop";
import styles from "./Landing.module.css";

/** One dot every 4 CSS px; the canvas holds 2 pixels per dot step and is scaled up without smoothing, so dots stay hard. */
const PITCH = 4;

/**
 * A field of small square dots, ordered-dithered (a 4 × 4 Bayer pattern) from a slow wave that thickens toward the
 * bottom, so the owls land on a dense green ground. Near the pointer the field fills in. Solid token colours only: the
 * dither makes the fade, not a gradient. */
export function DitherField() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    let cols = 0;
    let rows = 0;
    let image: ImageData;
    let pointer: { x: number; y: number } | null = null;
    let colors = { dot: tokenRgb(element, "--mint-dot"), lit: tokenRgb(element, "--brand") };

    const size = () => {
      cols = Math.ceil(element.clientWidth / PITCH);
      rows = Math.ceil(element.clientHeight / PITCH);
      element.width = cols * 2;
      element.height = rows * 2;
      image = context.createImageData(element.width, element.height);
    };

    const draw = (now: number) => {
      const t = now / 1000;
      const pixels = new Uint32Array(image.data.buffer);
      pixels.fill(0);
      const pack = ([r, g, b]: [number, number, number]) => (255 << 24) | (b << 16) | (g << 8) | r;
      const dot = pack(colors.dot);
      const lit = pack(colors.lit);
      for (let y = 0; y < rows; y++) {
        const depth = Math.max(0, (y / rows - 0.42) / 0.58);
        for (let x = 0; x < cols; x++) {
          let value = depth * depth * 0.95 + 0.11 * Math.sin(x / 22 + t * 0.6) + 0.07 * Math.sin(x / 9 - t * 0.9 + y / 15);
          if (pointer) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            value += 0.42 * Math.exp(-(dx * dx + dy * dy) / 260);
          }
          const threshold = Dither.at(x, y);
          if (value <= threshold) continue;
          pixels[y * 2 * element.width + x * 2] = value > threshold + 0.55 ? lit : dot;
        }
      }
      context.putImageData(image, 0, 0);
    };

    size();
    const resize = new ResizeObserver(size);
    resize.observe(element);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const recolor = () => {
      colors = { dot: tokenRgb(element, "--mint-dot"), lit: tokenRgb(element, "--brand") };
    };
    scheme.addEventListener("change", recolor);
    const hero = element.parentElement!;
    const move = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      pointer = { x: (event.clientX - box.left) / PITCH, y: (event.clientY - box.top) / PITCH };
    };
    const leave = () => {
      pointer = null;
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    const stop = runWhileVisible(element, draw, 30);
    return () => {
      stop();
      resize.disconnect();
      scheme.removeEventListener("change", recolor);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvas} className={styles.dither} aria-hidden="true" />;
}
