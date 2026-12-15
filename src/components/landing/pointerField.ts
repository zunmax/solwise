/** A ripple ring from a click or tap, in cells, with the time it started. */
type Ripple = { x: number; y: number; start: number };

/** How much of the trail is left after each frame; with 0.004 also taken off, a full cell fades out in about 50 frames. */
const DECAY = 0.95;
/** Ripple rings travel this many cells a second, this many cells thick. */
const RIPPLE_SPEED = 34;
const RIPPLE_WIDTH = 2.6;
const RIPPLE_LIFE_MS = 1800;
const MAX_RIPPLES = 4;

const smoothstep = (edge: number, value: number) => {
  const t = Math.min(1, Math.max(0, value / edge));
  return t * t * (3 - 2 * t);
};

/** What the pointer adds to a dither field, per cell from 0 to 1: a trail that fades a little each frame, stamped along
the whole path since the last frame so fast moves leave no gaps, and rings that run out from a click or tap. The
field feeds a Bayer threshold, so its soft falloff shows as dot density, never as a soft colour. */
export class PointerField {
  /** `reach` is how far round the pointer the trail spreads, in cells. */
  constructor(private reach: number) {}

  cols = 0;
  rows = 0;
  private trail = new Float32Array(0);
  private head: { x: number; y: number } | null = null;
  private last: { x: number; y: number } | null = null;
  /** A pointer at rest stamps nothing, so its trail fades out and the drawing loop can stop. */
  private moved = false;
  /** Whether any cell of the trail is above zero; once none is, fading the whole field each frame is skipped. */
  private live = false;
  private ripples: Ripple[] = [];

  resize(cols: number, rows: number) {
    this.cols = cols;
    this.rows = rows;
    this.trail = new Float32Array(cols * rows);
    this.live = false;
  }

  move(x: number, y: number) {
    this.head = { x, y };
    this.moved = true;
  }

  leave() {
    this.head = null;
    this.last = null;
  }

  tap(x: number, y: number, now: number) {
    this.ripples = [...this.ripples, { x, y, start: now }].slice(-MAX_RIPPLES);
  }

  /** Fades the trail and stamps the pointer's path since the last frame. Returns whether anything is still showing. */
  step(now: number): boolean {
    let peak = 0;
    if (this.live) {
      for (let index = 0; index < this.trail.length; index++) {
        const value = Math.max(0, this.trail[index] * DECAY - 0.004);
        this.trail[index] = value;
        if (value > peak) peak = value;
      }
    }
    if (this.head && this.moved) {
      this.stamp(this.last ?? this.head, this.head);
      this.last = this.head;
      this.moved = false;
      peak = 1;
    }
    this.live = peak > 0;
    this.ripples = this.ripples.filter((ripple) => now - ripple.start < RIPPLE_LIFE_MS);
    return peak > 0.01 || this.ripples.length > 0;
  }

  /** The pointer's share of the field at a cell. */
  at(x: number, y: number, now: number): number {
    let value = this.trail[y * this.cols + x] ?? 0;
    for (const ripple of this.ripples) {
      const age = (now - ripple.start) / 1000;
      const distance = Math.hypot(x - ripple.x, y - ripple.y);
      const off = (distance - RIPPLE_SPEED * age) / RIPPLE_WIDTH;
      value += 1.3 * Math.exp(-off * off) * Math.exp(-1.4 * age);
    }
    return value;
  }

  /** Raises every cell within reach of the segment from `from` to `to`, by how close it is. */
  private stamp(from: { x: number; y: number }, to: { x: number; y: number }) {
    const reach = this.reach;
    const left = Math.max(0, Math.floor(Math.min(from.x, to.x) - reach));
    const right = Math.min(this.cols - 1, Math.ceil(Math.max(from.x, to.x) + reach));
    const top = Math.max(0, Math.floor(Math.min(from.y, to.y) - reach));
    const bottom = Math.min(this.rows - 1, Math.ceil(Math.max(from.y, to.y) + reach));
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = dx * dx + dy * dy || 1;
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        const along = Math.min(1, Math.max(0, ((x - from.x) * dx + (y - from.y) * dy) / length));
        const distance = Math.hypot(x - (from.x + along * dx), y - (from.y + along * dy));
        const value = 1 - smoothstep(reach, distance);
        const index = y * this.cols + x;
        if (value > this.trail[index]) this.trail[index] = value;
      }
    }
  }
}
