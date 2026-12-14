"use client";

import { useEffect, useRef, useState } from "react";
import { CAST, Owl } from "./Owl";
import { runWhileVisible } from "./animationLoop";
import styles from "./Landing.module.css";

type Body = { id: number; look: number; x: number; y: number; vx: number; vy: number; r: number; angle: number; held: boolean };

const GRAVITY = 0.62;
/** The physics advances in fixed steps of this many milliseconds, so owls fall at the same speed at any frame rate. */
const STEP_MS = 1000 / 120;
/** After a long pause, such as the hero being off screen, catch up at most this much time. */
const MOST_CATCH_UP_MS = 100;
const MOST_OWLS = 40;
const MOST_AT_START = 26;

/**
 * Owl size from the hero's width, and how many owls fit in the `room` below its text: whole rows of owls, so the pile
 * stays under the buttons on any screen. Owls vary from 0.8 to 1.2 times `radius`. */
function fitPile(width: number, room: number) {
  const radius = Math.min(44, Math.max(22, width / 16));
  const perRow = Math.max(1, Math.floor(width / (radius * 2)));
  const rows = Math.max(1, Math.floor(room / (radius * 1.8)));
  /** Mixed sizes never pack into perfect rows, so fill three quarters of them. */
  const most = Math.min(MOST_OWLS, Math.floor(perRow * rows * 0.75));
  return { radius, most, start: Math.min(MOST_AT_START, Math.ceil(most * 0.65)) };
}

/**
 * The hero's owl pile: each owl is a circle in a small physics world with gravity, walls, a floor and owl-on-owl pushes.
 * Owls drop in on load, the headline's owl tosses more, and any owl can be dragged and thrown. Only the owls take touches,
 * so a finger anywhere else still scrolls the page. */
export function OwlPile({ tosser }: { tosser: string }) {
  const field = useRef<HTMLDivElement>(null);
  const [owls, setOwls] = useState<Body[]>([]);
  const bodies = useRef<Body[]>([]);
  const nodes = useRef(new Map<number, HTMLDivElement>());
  const nextId = useRef(0);

  useEffect(() => {
    const element = field.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = element.clientWidth;
    let height = element.clientHeight;
    /** The free height between the bottom of the hero's text and buttons and the hero's floor. */
    const roomBelowText = () => {
      const box = element.getBoundingClientRect();
      const text = [...element.parentElement!.children].filter((child) => child !== element && child.tagName !== "CANVAS");
      return box.bottom - Math.max(box.top, ...text.map((child) => child.getBoundingClientRect().bottom));
    };
    const first = fitPile(width, roomBelowText());
    const start = first.start;
    let { radius, most } = first;

    const add = (x: number, y: number, vx: number, vy: number) => {
      const id = nextId.current++;
      const r = radius * (0.8 + ((id * 37) % 5) / 10);
      bodies.current = [...bodies.current, { id, look: id % CAST.length, x, y, vx, vy, r, angle: 0, held: false }].slice(-most);
      setOwls(bodies.current);
    };

    const timers: number[] = [];
    if (still) {
      /** Reduced motion: the pile is already settled along the floor. */
      for (let index = 0; index < start; index++) add(radius + ((index * 2 * radius * 0.9) % Math.max(1, width - radius * 2)), height - radius * (1 + Math.floor((index * 2 * radius * 0.9) / width) * 1.6), 0, 0);
    } else {
      for (let index = 0; index < start; index++) {
        timers.push(window.setTimeout(() => add(40 + Math.random() * (width - 80), -60 - Math.random() * 300, (Math.random() - 0.5) * 4, 6 + Math.random() * 4), 200 + index * 55));
      }
    }

    const toss = document.getElementById(tosser);
    const onToss = () => {
      const button = toss!.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      add(button.left - box.left + button.width / 2, button.top - box.top + button.height / 2, (Math.random() - 0.5) * 17, still ? 0 : -15 - Math.random() * 7);
    };
    toss?.addEventListener("click", onToss);

    let grab: (Body & { last: { x: number; y: number; t: number } }) | null = null;
    const down = (event: PointerEvent) => {
      const owl = (event.target as HTMLElement).closest<HTMLElement>("[data-owl]");
      const body = owl && bodies.current.find((item) => item.id === Number(owl.dataset.owl));
      if (!body) return;
      body.held = true;
      grab = Object.assign(body, { last: { x: event.clientX, y: event.clientY, t: performance.now() } });
      owl.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!grab) return;
      const box = element.getBoundingClientRect();
      const now = performance.now();
      const dt = Math.max(16, now - grab.last.t);
      grab.vx = ((event.clientX - grab.last.x) / dt) * 16;
      grab.vy = ((event.clientY - grab.last.y) / dt) * 16;
      grab.x = event.clientX - box.left;
      grab.y = event.clientY - box.top;
      grab.last = { x: event.clientX, y: event.clientY, t: now };
    };
    const release = () => {
      if (grab) grab.held = false;
      grab = null;
    };
    element.addEventListener("pointerdown", down);
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", release);
    element.addEventListener("pointercancel", release);

    /** A resize, such as turning a phone, rescales the owls and drops the oldest ones that no longer fit. */
    const resize = new ResizeObserver(() => {
      width = element.clientWidth;
      height = element.clientHeight;
      const fit = fitPile(width, roomBelowText());
      if (fit.radius === radius && fit.most === most) return;
      const scale = fit.radius / radius;
      ({ radius, most } = fit);
      bodies.current = bodies.current.slice(-most);
      bodies.current.forEach((body) => (body.r *= scale));
      setOwls([...bodies.current]);
    });
    resize.observe(element);

    let last = 0;
    let spare = 0;
    const step = (now: number) => {
      const list = bodies.current;
      spare += last ? Math.min(now - last, MOST_CATCH_UP_MS) : 2 * STEP_MS;
      last = now;
      const passes = Math.floor(spare / STEP_MS);
      spare -= passes * STEP_MS;
      for (let pass = 0; pass < passes; pass++) {
        for (const body of list) {
          if (body.held) continue;
          body.vy += GRAVITY;
          body.vx *= 0.995;
          body.x += body.vx / 2;
          body.y += body.vy / 2;
          if (body.y + body.r > height) {
            body.y = height - body.r;
            body.vy *= -0.32;
            body.vx *= 0.86;
          }
          if (body.x - body.r < 0) {
            body.x = body.r;
            body.vx *= -0.5;
          }
          if (body.x + body.r > width) {
            body.x = width - body.r;
            body.vx *= -0.5;
          }
        }
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i];
            const b = list[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const distance = Math.hypot(dx, dy);
            const least = a.r + b.r;
            if (distance === 0 || distance >= least) continue;
            const nx = dx / distance;
            const ny = dy / distance;
            const push = (least - distance) / 2;
            if (!a.held) {
              a.x -= nx * push;
              a.y -= ny * push;
            }
            if (!b.held) {
              b.x += nx * push;
              b.y += ny * push;
            }
            const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (closing < 0) {
              const impulse = -closing * 0.6;
              if (!a.held) {
                a.vx -= impulse * nx;
                a.vy -= impulse * ny;
              }
              if (!b.held) {
                b.vx += impulse * nx;
                b.vy += impulse * ny;
              }
            }
          }
        }
      }
      for (const body of list) {
        body.angle += ((body.vx / body.r) * passes) / 2;
        const node = nodes.current.get(body.id);
        if (node) node.style.transform = `translate(${body.x - body.r}px, ${body.y - body.r}px) rotate(${body.angle}rad)`;
      }
    };
    const stop = still ? () => {} : runWhileVisible(element, step);
    if (still) requestAnimationFrame(step);

    return () => {
      stop();
      timers.forEach(clearTimeout);
      resize.disconnect();
      toss?.removeEventListener("click", onToss);
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", release);
      element.removeEventListener("pointercancel", release);
    };
  }, [tosser]);

  return (
    <div ref={field} className={styles.pile} aria-hidden="true">
      {owls.map((body) => (
        <div
          key={body.id}
          data-owl={body.id}
          ref={(node) => {
            if (node) nodes.current.set(body.id, node);
            else nodes.current.delete(body.id);
          }}
          className={styles.pileOwl}
          style={{ width: body.r * 2, height: body.r * 2, transform: `translate(${body.x - body.r}px, ${body.y - body.r}px)` }}
        >
          <Owl look={CAST[body.look]} beat={body.id} />
        </div>
      ))}
    </div>
  );
}
