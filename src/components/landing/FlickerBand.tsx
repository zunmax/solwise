"use client";

import { useEffect, useRef } from "react";
import { Dither } from "@/vendor/fabric-kit/dither";
import { runWhileVisible } from "./animationLoop";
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

    const draw = () => {
      const style = getComputedStyle(element);
      const ink = style.getPropertyValue("--text").trim();
      const green = style.getPropertyValue("--brand").trim();
      context.clearRect(0, 0, element.clientWidth, element.clientHeight);
      cells.forEach((cell, index) => {
        if (!cell.shown) return;
        if (Math.random() < 0.02) cell.alpha = Math.random() * (cell.green ? 0.9 : 0.32);
        context.globalAlpha = cell.alpha;
        context.fillStyle = cell.green ? green : ink;
        context.fillRect((index % cols) * STEP, Math.floor(index / cols) * STEP, SQUARE, SQUARE);
      });
      context.globalAlpha = 1;
    };

    size();
    const resize = new ResizeObserver(() => {
      size();
      draw();
    });
    resize.observe(element);
    const stop = runWhileVisible(element, draw, 24);
    return () => {
      stop();
      resize.disconnect();
    };
  }, []);

  return <canvas ref={canvas} className={styles.flicker} aria-hidden="true" />;
}
