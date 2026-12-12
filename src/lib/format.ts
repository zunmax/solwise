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

/** Keeps enough digits to show a stablecoin moving by a hundredth of a cent. */
export function formatPrice(value: number): string {
  const digits = value >= 1000 ? 2 : value >= 0.1 ? 4 : 8;
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: Math.min(digits, 2), maximumFractionDigits: digits });
}

export function formatAmount(value: number): string {
  if (value >= 1_000_000) return compactAmount.format(value);
  return value > 0 && value < 0.0001 ? smallAmount.format(value) : amountFormat.format(value);
}

/** `value` is already a percent, such as 2.5 for 2.5%. */
export function formatPercent(value: number, withSign = false): string {
  const sign = withSign && value > 0 ? "+" : "";
  return `${sign}${value.toFixed(Math.abs(value) < 10 ? 2 : 1)}%`;
}

const ratioFormat = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });

/** A price quoted in another token, such as 0.0034 SOL per JUP. */
export function formatRatio(value: number, unit: string): string {
  return `${ratioFormat.format(value)} ${unit}`;
}

export function shortAddress(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}
