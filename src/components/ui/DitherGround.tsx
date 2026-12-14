"use client";

import { useEffect, useRef } from "react";
import { Dither } from "@/vendor/fabric-kit/dither";
import { runWhileVisible, tokenRgb } from "./animationLoop";

/** One dot every 4 CSS px, each dot 3px square, so a 1px gap keeps them apart. */
const PITCH = 4;
const DOT = 3;

const pack = ([r, g, b]: [number, number, number]) => (255 << 24) | (b << 16) | (g << 8) | r;

/**
 * A slow field of ordered-dither dots in `--mint-dot`: two crossing waves, thresholded by the 4 × 4 Bayer pattern, so
 * patches thicken and thin as they drift. It fills its positioned parent; `className` places it there. */
export function DitherGround({ className }: { className: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    let image: ImageData | null = null;
    let cols = 0;
    let rows = 0;
    let dot = 0;
    const recolor = () => {
      dot = pack(tokenRgb(element, "--mint-dot"));
    };
    const size = () => {
      cols = Math.ceil(element.clientWidth / PITCH);
      rows = Math.ceil(element.clientHeight / PITCH);
      /** A hidden canvas measures 0, and an empty image cannot be made; the next resize sizes it. */
      if (!cols || !rows) return;
      element.width = cols * PITCH;
      element.height = rows * PITCH;
      image = context.createImageData(element.width, element.height);
    };
    const draw = (now: number) => {
      if (!image) return;
      const t = (now / 1000) * 1.8;
      const pixels = new Uint32Array(image.data.buffer);
      const width = element.width;
      pixels.fill(0);
      for (let y = 0; y < rows; y++) {
        const across = Math.cos(y / 7 - t * 0.7);
        for (let x = 0; x < cols; x++) {
          if (0.35 + 0.3 * Math.sin(x / 9 + t) * across <= Dither.at(x, y)) continue;
          for (let dy = 0; dy < DOT; dy++) pixels.fill(dot, (y * PITCH + dy) * width + x * PITCH, (y * PITCH + dy) * width + x * PITCH + DOT);
        }
      }
      context.putImageData(image, 0, 0);
    };

    /** With reduced motion the loop draws one still picture, so a resize or a theme change has to redraw it. */
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const restyle = () => {
      recolor();
      if (still) draw(0);
    };
    const resized = () => {
      size();
      if (still) draw(0);
    };
    recolor();
    size();
    const resize = new ResizeObserver(resized);
    resize.observe(element);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", restyle);
    const stop = runWhileVisible(element, draw, 30);
    return () => {
      stop();
      resize.disconnect();
      scheme.removeEventListener("change", restyle);
    };
  }, []);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
