import { useSyncExternalStore } from "react";

/** The tour of the page on screen, if it has one, so the sidebar can offer to replay it. Not saved between visits. */
let currentTour: string | null = null;
const listeners = new Set<() => void>();

export function setCurrentTour(id: string | null) {
  currentTour = id;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCurrentTour(): string | null {
  return useSyncExternalStore(subscribe, () => currentTour, () => null);
}

const REPLAY_EVENT = "solwise:tour-replay";

export function replayTour() {
  window.dispatchEvent(new Event(REPLAY_EVENT));
}

export function onReplayTour(start: () => void) {
  window.addEventListener(REPLAY_EVENT, start);
  return () => window.removeEventListener(REPLAY_EVENT, start);
}
