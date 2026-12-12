/** Evenly spaced round values (1, 2 or 5 times a power of ten) that cover `min` to `max`. */
export function niceTicks(min: number, max: number, targetCount = 5): number[] {
  if (max <= min) max = min + Math.abs(min || 1) * 0.01;
  const rawStep = (max - min) / Math.max(1, targetCount - 1);
  const power = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= rawStep)!;
  const ticks = [Number((Math.floor(min / step) * step).toPrecision(12))];
  while (ticks[ticks.length - 1] < max) ticks.push(Number((ticks[ticks.length - 1] + step).toPrecision(12)));
  return ticks;
}
