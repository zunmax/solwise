"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { runWhileVisible } from "@/components/ui/animationLoop";
import type { Source } from "./content";
import styles from "./Landing.module.css";

type FlowOutput = { id: string; name: string; line: string; icon: IconName };
type Point = { x: number; y: number };
type Rect = { left: number; right: number; top: number; bottom: number; x: number; y: number };
type Route = { path: SVGPathElement; length: number; source?: number; output?: string; packet?: SVGRectElement; lit?: boolean };

/**
 * Stacked, a route runs this far outside its node's column, plus a step per row further from the bus; the outermost,
 * 3 + 3 × 2 = 9px out, stays inside the panel's 12px phone padding. */
const GUTTER = 3;
const GUTTER_STEP = 2;
const CORNER = 14;
const PACKET = 6;
/** While nobody points at a source, the diagram lights each one in turn for this long. */
const CYCLE_MS = 2600;

/** A path through `points` with straight runs and rounded corners, so every route is drawn on a grid. */
function elbowPath(points: Point[]): string {
  let d = `M${points[0].x} ${points[0].y}`;
  for (let index = 1; index < points.length - 1; index++) {
    const [before, at, after] = [points[index - 1], points[index], points[index + 1]];
    const inLength = Math.hypot(at.x - before.x, at.y - before.y);
    const outLength = Math.hypot(after.x - at.x, after.y - at.y);
    const radius = Math.min(CORNER, inLength / 2, outLength / 2);
    if (radius < 0.5) {
      d += ` L${at.x} ${at.y}`;
      continue;
    }
    const start = { x: at.x - ((at.x - before.x) / inLength) * radius, y: at.y - ((at.y - before.y) / inLength) * radius };
    const end = { x: at.x + ((after.x - at.x) / outLength) * radius, y: at.y + ((after.y - at.y) / outLength) * radius };
    d += ` L${start.x} ${start.y} Q${at.x} ${at.y} ${end.x} ${end.y}`;
  }
  const last = points[points.length - 1];
  return `${d} L${last.x} ${last.y}`;
}

function SourceLogo({ source, logos }: { source: Source; logos: Record<string, string> }) {
  if (source.logo === "coingecko") return <Image src="/brand/coingecko-symbol.svg" alt="" width={24} height={24} unoptimized />;
  if ("coinId" in source.logo && logos[source.logo.coinId]) return <Image src={logos[source.logo.coinId]} alt="" width={24} height={24} />;
  return <b>{"initials" in source.logo ? source.logo.initials : source.name.slice(0, 1)}</b>;
}

/**
 * Where Solwise's numbers come from: each source runs into one trunk that feeds Sol, and Sol's trunk runs out to each
 * section, every route drawn with straight runs and rounded corners. Pointing at or tapping a source lights its routes
 * and the sections it feeds, with packets running along them; left alone, the diagram lights each source in turn. */
export function DataFlow({ sources, outputs, logos, core }: { sources: Source[]; outputs: FlowOutput[]; logos: Record<string, string>; core: ReactNode }) {
  const flow = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const routes = useRef<Route[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [held, setHeld] = useState(false);
  const feeds = active === null ? null : sources[active].feeds;

  /** Draws the routes from where the nodes sit now, again on every resize. */
  useEffect(() => {
    const box = flow.current!;
    const canvas = svg.current!;
    const NS = "http://www.w3.org/2000/svg";
    const draw = () => {
      const frame = box.getBoundingClientRect();
      /** The panel may be scaled while it grows into view; routes are drawn in its own, unscaled units. */
      const scale = frame.width / (box.offsetWidth || frame.width) || 1;
      const rect = (element: Element) => {
        const r = element.getBoundingClientRect();
        const left = (r.left - frame.left) / scale;
        const top = (r.top - frame.top) / scale;
        const width = r.width / scale;
        const height = r.height / scale;
        return { left, right: left + width, top, bottom: top + height, x: left + width / 2, y: top + height / 2 };
      };
      const hub = rect(box.querySelector("[data-hub]")!);
      const sourceNodes = [...box.querySelectorAll("[data-source]")].map(rect);
      const outputNodes = [...box.querySelectorAll<HTMLElement>("[data-output]")];
      const outputRects = outputNodes.map(rect);
      /** The CSS stacks the diagram by its own width; reading where the hub ended up keeps the routes in step with it. */
      const stacked = hub.top > Math.max(...sourceNodes.map((node) => node.bottom));
      let inPaths: Point[][];
      let outPaths: Point[][];
      if (stacked) {
        const busIn = (Math.max(...sourceNodes.map((node) => node.bottom)) + hub.top) / 2;
        const busOut = (hub.bottom + Math.min(...outputRects.map((node) => node.top))) / 2;
        /**
         * Each node is joined at its outer side and its route runs down the gutter beside its column, never behind the
         * nodes below it. Rows further from the bus run further out, so no route crosses another's join.
         */
        const gutter = (node: Rect, far: number) => (node.x < hub.x ? node.left - GUTTER - far * GUTTER_STEP : node.right + GUTTER + far * GUTTER_STEP);
        const edge = (node: Rect) => (node.x < hub.x ? node.left : node.right);
        const rowOf = (nodes: Rect[]) => {
          const tops = [...new Set(nodes.map((node) => Math.round(node.top)))].sort((a, b) => a - b);
          return (node: Rect) => tops.indexOf(Math.round(node.top));
        };
        const sourceRow = rowOf(sourceNodes);
        const lastSourceRow = Math.max(...sourceNodes.map(sourceRow));
        const outputRow = rowOf(outputRects);
        inPaths = sourceNodes.map((node) => {
          const x = gutter(node, lastSourceRow - sourceRow(node));
          return [{ x: edge(node), y: node.y }, { x, y: node.y }, { x, y: busIn }, { x: hub.x, y: busIn }, { x: hub.x, y: hub.top }];
        });
        outPaths = outputRects.map((node) => {
          const x = gutter(node, outputRow(node));
          return [{ x: hub.x, y: hub.bottom }, { x: hub.x, y: busOut }, { x, y: busOut }, { x, y: node.y }, { x: edge(node), y: node.y }];
        });
      } else {
        const trunkIn = (Math.max(...sourceNodes.map((node) => node.right)) + hub.left) / 2;
        const trunkOut = (hub.right + Math.min(...outputRects.map((node) => node.left))) / 2;
        inPaths = sourceNodes.map((node) => [{ x: node.right, y: node.y }, { x: trunkIn, y: node.y }, { x: trunkIn, y: hub.y }, { x: hub.left, y: hub.y }]);
        outPaths = outputRects.map((node) => [{ x: hub.right, y: hub.y }, { x: trunkOut, y: hub.y }, { x: trunkOut, y: node.y }, { x: node.left, y: node.y }]);
      }
      canvas.replaceChildren();
      const make = (points: Point[], extra: Partial<Route>): Route => {
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", elbowPath(points));
        canvas.appendChild(path);
        return { path, length: path.getTotalLength(), ...extra };
      };
      routes.current = [
        ...inPaths.map((points, index) => make(points, { source: index })),
        ...outPaths.map((points, index) => make(points, { output: outputNodes[index].dataset.output })),
      ];
      routes.current.forEach((route) => {
        const packet = document.createElementNS(NS, "rect");
        packet.setAttribute("width", String(PACKET));
        packet.setAttribute("height", String(PACKET));
        canvas.appendChild(packet);
        route.packet = packet;
      });
      box.dispatchEvent(new Event("routes"));
    };
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(box);
    document.fonts?.ready.then(draw);
    return () => resize.disconnect();
  }, []);

  /** Marks routes hot or dim for the source lit now. */
  useEffect(() => {
    const box = flow.current!;
    const mark = () =>
      routes.current.forEach((route) => {
        const on = feeds !== null && (route.source !== undefined ? route.source === active : feeds.includes(route.output!));
        route.lit = on;
        route.path.classList.toggle(styles.hot, on);
        route.path.classList.toggle(styles.dim, feeds !== null && !on);
        route.packet?.classList.toggle(styles.hot, on);
      });
    mark();
    box.addEventListener("routes", mark);
    return () => box.removeEventListener("routes", mark);
  }, [active, feeds]);

  /** Packets run in along the lit source's route, then out along its sections' routes; only lit packets show, so only they move. */
  useEffect(() => {
    const move = (now: number) => {
      const t = (now % 1800) / 1800;
      for (const route of routes.current) {
        if (!route.packet || !route.lit) continue;
        const inbound = route.source !== undefined;
        const share = inbound ? Math.min(1, t * 2) : Math.max(0, t * 2 - 1);
        const point = route.path.getPointAtLength(share * route.length);
        route.packet.setAttribute("x", String(point.x - PACKET / 2));
        route.packet.setAttribute("y", String(point.y - PACKET / 2));
      }
    };
    return runWhileVisible(flow.current!, move);
  }, []);

  /** Left alone, each source lights in turn. */
  useEffect(() => {
    if (held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive((current) => (current === null ? 0 : (current + 1) % sources.length)), CYCLE_MS);
    return () => clearInterval(timer);
  }, [held, sources.length]);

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
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse") return;
              setHeld(true);
              setActive(index);
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== "mouse") return;
              setHeld(false);
            }}
            onClick={() => {
              setHeld(index !== active);
              setActive(index === active ? null : index);
            }}
          >
            <span className={styles.nodeTile}>
              <SourceLogo source={source} logos={logos} />
            </span>
            <span className={styles.nodeText}>
              {source.name}
              <small>{source.what}</small>
            </span>
          </button>
        ))}
      </div>
      <div className={styles.hub} data-hub>
        {core}
      </div>
      <div className={`${styles.flowColumn} ${styles.flowOutputs}`}>
        {outputs.map((output) => (
          <span key={output.id} data-output={output.id} className={`${styles.node} ${state(Boolean(feeds?.includes(output.id)))}`}>
            <span className={styles.nodeTile}>
              <Icon name={output.icon} size={20} />
            </span>
            <span className={styles.nodeText}>
              {output.name}
              <small>{output.line}</small>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
