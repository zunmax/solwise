"use client";

import { useEffect, useRef } from "react";
import { runWhileVisible } from "@/components/ui/animationLoop";
import { Dither } from "@/vendor/fabric-kit/dither";
import styles from "./Landing.module.css";

const SQUARE = 4;
const STEP = 10;

/**
 * The closing band: a grid of small squares that flicker on and off, a few of them in brand green. The grid thins out
 * toward the middle by a Bayer dither, leaving the call to action on a clear patch with a hard-edged, dotted fringe. */
export function FlickerBand() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    let cols = 0;
    let rows = 0;
    let cells: { alpha: number; green: boolean; shown: boolean }[] = [];

    const size = () => {
      const ratio = devicePixelRatio || 1;
      element.width = element.clientWidth * ratio;
      element.height = element.clientHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      cols = Math.ceil(element.clientWidth / STEP);
      rows = Math.ceil(element.clientHeight / STEP);
      cells = Array.from({ length: cols * rows }, (_, index) => {
        const x = index % cols;
        const y = Math.floor(index / cols);
        const away = Math.hypot((x - cols / 2) / (cols / 2), (y - rows / 2) / (rows / 2));
        return { alpha: Math.random() * 0.3, green: Math.random() < 0.04, shown: Math.min(1, Math.max(0, (away - 0.35) * 1.6)) > Dither.at(x, y) };
      });
    };

    let colors = { ink: "", green: "" };
    const recolor = () => {
      const style = getComputedStyle(element);
      colors = { ink: style.getPropertyValue("--text").trim(), green: style.getPropertyValue("--brand").trim() };
    };
    const paint = (cell: (typeof cells)[number], index: number) => {
      const x = (index % cols) * STEP;
      const y = Math.floor(index / cols) * STEP;
      context.clearRect(x, y, SQUARE, SQUARE);
      context.globalAlpha = cell.alpha;
      context.fillStyle = cell.green ? colors.green : colors.ink;
      context.fillRect(x, y, SQUARE, SQUARE);
    };
    const paintAll = () => {
      context.clearRect(0, 0, element.clientWidth, element.clientHeight);
      cells.forEach((cell, index) => cell.shown && paint(cell, index));
      context.globalAlpha = 1;
    };
    /** Each frame about one square in fifty changes, so only those are repainted. */
    const draw = () => {
      cells.forEach((cell, index) => {
        if (!cell.shown || Math.random() >= 0.02) return;
        cell.alpha = Math.random() * (cell.green ? 0.9 : 0.32);
        paint(cell, index);
      });
      context.globalAlpha = 1;
    };

    recolor();
    size();
    const resize = new ResizeObserver(() => {
      size();
      paintAll();
    });
    resize.observe(element);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      recolor();
      paintAll();
    };
    scheme.addEventListener("change", onScheme);
    const stop = runWhileVisible(element, draw, 24);
    return () => {
      stop();
      resize.disconnect();
      scheme.removeEventListener("change", onScheme);
    };
  }, []);

  return <canvas ref={canvas} className={styles.flicker} aria-hidden="true" />;
}
