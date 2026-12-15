"use client";

import { useEffect, useRef } from "react";
import { Dither } from "@/vendor/fabric-kit/dither";

/** One dither cell, in CSS pixels. */
const CELL = 3;
/** Share of the cells lit in the empty part, so the track shows as a faint dotted line. */
const TRACK = 0.22;

/**
 * A progress bar drawn in ordered-dither cells: solid `--brand` up to `fill` (0 to 1), a faint dotted track after it.
 * It fills its box; `className` sizes it. */
export function DitherBar({ fill, className }: { fill: number; className: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    const draw = () => {
      const width = Math.ceil(element.clientWidth / CELL);
      const height = Math.ceil(element.clientHeight / CELL);
      if (!width || !height) return;
      element.width = width;
      element.height = height;
      const style = getComputedStyle(element);
      const lit = style.getPropertyValue("--brand").trim();
      const track = style.getPropertyValue("--line-strong").trim();
      context.clearRect(0, 0, width, height);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const filled = x / width < fill;
          if (!filled && TRACK <= Dither.at(x, y)) continue;
          context.fillStyle = filled ? lit : track;
          context.fillRect(x, y, 1, 1);
        }
      }
    };
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", draw);
    return () => {
      resize.disconnect();
      scheme.removeEventListener("change", draw);
    };
  }, [fill]);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
