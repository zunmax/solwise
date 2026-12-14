"use client";

import { useEffect, useRef } from "react";
import { Dither } from "@/vendor/fabric-kit/dither";
import styles from "./SafetyBreakdown.module.css";

/** One dither square, in CSS pixels. */
const CELL = 3;
/** The waterline thins out over this many CSS pixels, so the level reads as a hard pixel edge, not a ruled line. */
const EDGE = 12;
/** Below the waterline every cell under this threshold is lit: a 55% dither, so the score's number stays readable on it. */
const DENSITY = 0.55;
const RISE_MS = 1100;

type Props = {
  /** 0 to 100. */
  score: number;
  /** The colour token the fill is drawn in. */
  color: "--good-fill" | "--warn-fill" | "--bad-fill";
};

/**
 * A dithered fill that rises from the bottom of its square to the score, once, when the square first scrolls into view.
 * With reduced motion it is drawn full at once. */
export function ScoreFill({ score, color }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    let risen = 0;
    let frame = 0;

    const draw = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      const ratio = devicePixelRatio || 1;
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(element).getPropertyValue(color).trim();
      const waterline = height * (1 - (score / 100) * risen);
      for (let row = 0; row * CELL < height; row++) {
        const y = row * CELL;
        const depth = Math.min(1, Math.max(0, (y - waterline) / EDGE + 0.5));
        if (!depth) continue;
        for (let column = 0; column * CELL < width; column++) {
          if (depth * DENSITY > Dither.at(column, row)) context.fillRect(column * CELL, y, CELL, CELL);
        }
      }
    };

    const rise = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        risen = 1;
        draw();
        return;
      }
      const start = performance.now();
      const step = (now: number) => {
        const done = Math.min(1, (now - start) / RISE_MS);
        risen = 1 - Math.pow(1 - done, 3);
        draw();
        if (done < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      rise();
    });
    observer.observe(element);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", draw);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      scheme.removeEventListener("change", draw);
    };
  }, [score, color]);

  return <canvas ref={canvas} className={styles.fill} aria-hidden="true" />;
}
