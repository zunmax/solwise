/**
 * Runs `frame` on every animation frame while `element` is on screen, at most `fps` times a second. With reduced
 * motion on it runs `frame` once, as a still picture. Returns the function that stops it, for an effect's cleanup. */
export function runWhileVisible(element: Element, frame: (now: number) => void, fps = 60): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    frame(0);
    return () => {};
  }
  let handle = 0;
  let last = 0;
  const gap = 1000 / fps;
  const tick = (now: number) => {
    handle = requestAnimationFrame(tick);
    /** Frame times jitter by a fraction of a millisecond, so a 60 Hz frame can arrive just under `gap` and still count. */
    if (now - last < gap - 1) return;
    last = now;
    frame(now);
  };
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(handle);
    if (entry.isIntersecting) handle = requestAnimationFrame(tick);
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(handle);
  };
}

/**
 * A hex colour token, such as `--brand`, as one opaque pixel for a `Uint32Array` view of canvas `ImageData`, whose
 * bytes run red, green, blue, alpha in memory, so on little-endian machines the word reads alpha-blue-green-red. */
export function tokenPixel(element: Element, token: string): number {
  const hex = getComputedStyle(element).getPropertyValue(token).trim().replace("#", "");
  const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex;
  const [red, green, blue] = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16) || 0);
  return (255 << 24) | (blue << 16) | (green << 8) | red;
}
