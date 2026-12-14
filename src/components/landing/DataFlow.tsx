"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { runWhileVisible } from "./animationLoop";
import styles from "./Landing.module.css";

type FlowSource = { name: string; what: string; icon: IconName | null; feeds: string[] };
type FlowOutput = { id: string; name: string; line: string; icon: IconName };
type Line = { path: SVGPathElement; length: number; source?: number; output?: string };

/** Below this width the diagram runs top to bottom: sources, then Sol, then the sections. */
const STACKED_WIDTH = 760;

/**
 * Where Solwise's numbers come from: a curve from each source into Sol and from Sol to each section, with dots running
 * along them. Hovering or tapping a source lights only the sections it feeds. */
export function DataFlow({ sources, outputs, core }: { sources: FlowSource[]; outputs: FlowOutput[]; core: ReactNode }) {
  const flow = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const feeds = active === null ? null : sources[active].feeds;

  useEffect(() => {
    const box = flow.current!;
    const canvas = svg.current!;
    const NS = "http://www.w3.org/2000/svg";
    let lines: Line[] = [];
    let dots: { line: Line; dot: SVGCircleElement; offset: number }[] = [];

    const anchor = (element: Element, side: "source" | "core" | "output") => {
      const frame = box.getBoundingClientRect();
      const rect = element.getBoundingClientRect();
      const midX = rect.left - frame.left + rect.width / 2;
      const midY = rect.top - frame.top + rect.height / 2;
      if (box.clientWidth < STACKED_WIDTH) {
        if (side === "source") return { x: midX, y: rect.bottom - frame.top };
        if (side === "output") return { x: midX, y: rect.top - frame.top };
        return { x: midX, y: midY };
      }
      if (side === "source") return { x: rect.right - frame.left, y: midY };
      if (side === "output") return { x: rect.left - frame.left, y: midY };
      return { x: midX, y: midY };
    };
    const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      if (Math.abs(b.y - a.y) > Math.abs(b.x - a.x)) {
        const middle = (a.y + b.y) / 2;
        return `M${a.x} ${a.y} C${a.x} ${middle} ${b.x} ${middle} ${b.x} ${b.y}`;
      }
      const middle = (a.x + b.x) / 2;
      return `M${a.x} ${a.y} C${middle} ${a.y} ${middle} ${b.y} ${b.x} ${b.y}`;
    };

    const draw = () => {
      canvas.replaceChildren();
      const center = anchor(box.querySelector("[data-core]")!, "core");
      const make = (d: string, extra: Partial<Line>) => {
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        canvas.appendChild(path);
        return { path, length: path.getTotalLength(), ...extra };
      };
      lines = [
        ...[...box.querySelectorAll("[data-source]")].map((node, index) => make(curve(anchor(node, "source"), center), { source: index })),
        ...[...box.querySelectorAll<HTMLElement>("[data-output]")].map((node) => make(curve(center, anchor(node, "output")), { output: node.dataset.output })),
      ];
      dots = lines.flatMap((line, index) =>
        [0, 0.5].map((start) => {
          const dot = document.createElementNS(NS, "circle");
          dot.setAttribute("r", "3.5");
          canvas.appendChild(dot);
          return { line, dot, offset: start + (index % 3) * 0.13 };
        }),
      );
      move(0);
    };
    const move = (now: number) => {
      const t = now / 2600;
      for (const { line, dot, offset } of dots) {
        const point = line.path.getPointAtLength(((t + offset) % 1) * line.length);
        dot.setAttribute("transform", `translate(${point.x} ${point.y})`);
      }
    };

    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(box);
    document.fonts?.ready.then(draw);
    const stop = runWhileVisible(box, move);
    return () => {
      stop();
      resize.disconnect();
    };
  }, []);

  /** Marks lines and nodes hot or dim for the source picked; the SVG children are drawn outside React. */
  useEffect(() => {
    svg.current?.querySelectorAll("path").forEach((path, index) => {
      const fromSource = index < sources.length;
      const on = feeds !== null && (fromSource ? index === active : feeds.includes(outputs[index - sources.length].id));
      path.classList.toggle(styles.hot, on);
      path.classList.toggle(styles.dim, feeds !== null && !on);
    });
  }, [active, feeds, sources.length, outputs]);

  const state = (on: boolean) => (feeds === null ? "" : on ? styles.hot : styles.dim);

  return (
    <div ref={flow} className={styles.flow}>
      <svg ref={svg} className={styles.lines} aria-hidden="true" />
      <div className={`${styles.flowColumn} ${styles.flowSources}`}>
        {sources.map((source, index) => (
          <button
            key={source.name}
            type="button"
            data-source
            className={`${styles.node} ${state(index === active)}`}
            aria-pressed={index === active}
            onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
            onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
            onClick={() => setActive(index === active ? null : index)}
          >
            {source.icon ? <Icon name={source.icon} size={19} /> : <Image src="/brand/coingecko-symbol.svg" alt="" width={19} height={19} unoptimized />}
            <span>
              {source.name}
              <small>{source.what}</small>
            </span>
          </button>
        ))}
      </div>
      <div className={styles.core} data-core>
        {core}
      </div>
      <div className={`${styles.flowColumn} ${styles.flowOutputs}`}>
        {outputs.map((output) => (
          <span key={output.id} data-output={output.id} className={`${styles.node} ${state(Boolean(feeds?.includes(output.id)))}`}>
            <Icon name={output.icon} size={19} />
            <span>
              {output.name}
              <small>{output.line}</small>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
