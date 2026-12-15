/** A value from a page's URL query, which can be missing or repeated. */
type QueryValue = string | string[] | undefined;

/** The choice whose `id` the URL names, or `fallback` when it names none of them. */
export const pickById = <T extends { id: string }>(choices: readonly T[], value: QueryValue, fallback: T): T =>
  choices.find((choice) => choice.id === value) ?? fallback;

/** A number from the URL, or `fallback` when it is missing, repeated or outside [min, max]. */
export function readNumber(value: QueryValue, fallback: number, min: number, max: number): number {
  const number = Number(value);
  return typeof value === "string" && Number.isFinite(number) && number >= min && number <= max ? number : fallback;
}
