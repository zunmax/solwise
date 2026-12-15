/** `items` in consecutive groups of at most `size`, in order, for APIs that take a limited number of ids per request. */
export function chunk<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));
}
