/** About this many ticks along an axis. */
const TARGET_TICKS = 5;

/** Evenly spaced round values (1, 2 or 5 times a power of ten) that cover `min` to `max`, which must be finite. */
export function niceTicks(min: number, max: number): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) throw new RangeError("Chart bounds must be finite numbers");
  if (max <= min) max = min + Math.abs(min || 1) * 0.01;
  const rawStep = (max - min) / (TARGET_TICKS - 1);
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= rawStep)!;
  const ticks = [Number((Math.floor(min / step) * step).toPrecision(12))];
  while (ticks[ticks.length - 1] < max) ticks.push(Number((ticks[ticks.length - 1] + step).toPrecision(12)));
  return ticks;
}
