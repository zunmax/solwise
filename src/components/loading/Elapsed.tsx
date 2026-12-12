"use client";

import { useEffect, useState } from "react";

/** Under this many seconds a load feels instant, so no count is shown. */
const SHOW_AFTER_SECONDS = 2;

/**
 * Seconds since this mounted, such as " · 12s", so a slow load visibly keeps going even with animations turned off.
 * Give it a new `key` to start again from zero. */
export function Elapsed() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);
  return seconds >= SHOW_AFTER_SECONDS ? <span> · {seconds}s</span> : null;
}
