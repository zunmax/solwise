/**
 * `localStorage` in the browser. Reading or writing it throws where the visitor blocks site data, so a blocked read
 * returns null and a blocked write is skipped: the page still works, and the choice simply is not kept. */
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /** Blocked storage: nothing can be kept, and nothing else depends on the write. */
  }
}
