const compactUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});
const wholeUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const centsUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const amountFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
const smallAmount = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 3 });
const compactAmount = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 });

/** $171.82B from one hundred thousand, $8,214 from one thousand, $4.15 below, and $0 for zero. */
export function formatUsd(value: number): string {
  const size = Math.abs(value);
  if (size >= 100_000) return compactUsd.format(value);
  return size >= 1000 || size === 0 ? wholeUsd.format(value) : centsUsd.format(value);
}

/** Decimal places that show a stablecoin moving by a hundredth of a cent. */
export const priceDigits = (value: number) => (value >= 1000 ? 2 : value >= 0.1 ? 4 : 8);

/** `fixedDigits` prints exactly that many decimals, so prices shown side by side line up. */
export function formatPrice(value: number, fixedDigits?: number): string {
  const digits = fixedDigits ?? priceDigits(value);
  const minimum = fixedDigits ?? Math.min(digits, 2);
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: minimum, maximumFractionDigits: digits });
}

export function formatAmount(value: number): string {
  if (value >= 1_000_000) return compactAmount.format(value);
  return value > 0 && value < 0.0001 ? smallAmount.format(value) : amountFormat.format(value);
}

/** An amount moved in a trade or transfer: whole tokens from one thousand up, where decimals add nothing. */
export const formatTokenAmount = (value: number) => formatAmount(value >= 1000 ? Math.round(value) : value);

const percentDigits = (value: number) => (Math.abs(value) < 10 ? 2 : 1);

/** `value` is already a percent, such as 2.5 for 2.5%. Values that round to zero print as 0.00%, never -0.00%. */
export function formatPercent(value: number, withSign = false): string {
  const digits = percentDigits(value);
  const rounded = Number(value.toFixed(digits)) || 0;
  const sign = withSign && rounded > 0 ? "+" : "";
  return `${sign}${rounded.toFixed(digits)}%`;
}

/** A signed percent with a fixed number of decimals, such as funding rates. A value that rounds to zero prints with no sign. */
export function formatSignedPercent(value: number, digits: number): string {
  const rounded = Number(value.toFixed(digits)) || 0;
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(digits)}%`;
}

/** Whether a change shows as up, down, or flat once printed by `formatPercent`. */
export function changeDirection(value: number): "up" | "down" | "flat" {
  const rounded = Number(value.toFixed(percentDigits(value)));
  return rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
}

const ratioFormat = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });

/** A price quoted in another token, such as 0.0034 SOL per JUP; with an empty unit, the number alone. */
export function formatRatio(value: number, unit: string): string {
  return unit ? `${ratioFormat.format(value)} ${unit}` : ratioFormat.format(value);
}

const dateFormat = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** A calendar date in UTC, such as Mar 15, 2027. `time` is in milliseconds. */
export const formatDate = (time: number) => dateFormat.format(time);

const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** A day in UTC without its year, such as Mar 15, for chart labels. `time` is in milliseconds. */
export const formatDay = (time: number) => dayFormat.format(time);

const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
  timeZoneName: "short",
});

/** A moment in UTC, such as Dec 15, 9:22 AM UTC, so the server and browser renders match. `time` is in milliseconds. */
export const formatDateTime = (time: number) => dateTimeFormat.format(time);

export function shortAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

/** Words as a sentence lists them: "a", "a and b", "a, b and c". */
export const listWords = (words: string[]) => (words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`);
