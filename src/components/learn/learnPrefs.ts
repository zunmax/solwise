import { useSyncExternalStore } from "react";

export type Role = "learner" | "pro";

/** How Solwise teaches this visitor, kept in this browser only. */
export type LearnPrefs = {
  role: Role | null;
  tours: boolean;
  learningMode: boolean;
  /** Sections whose tour was finished or skipped. */
  toursSeen: string[];
  /** Lessons marked done, as "topic/lesson". */
  lessonsDone: string[];
};

const STORAGE_KEY = "solwise:learn";
/** `storage` events reach only other tabs, so changes in this tab announce themselves with this event. */
const CHANGE_EVENT = "solwise:learn-change";
const EMPTY: LearnPrefs = { role: null, tours: false, learningMode: false, toursSeen: [], lessonsDone: [] };

const strings = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);

/** Saved values come from the browser, so each one is checked before use. */
function parse(raw: string | null): LearnPrefs {
  if (!raw) return EMPTY;
  try {
    const saved = JSON.parse(raw) as Record<string, unknown>;
    return {
      role: saved.role === "learner" || saved.role === "pro" ? saved.role : null,
      tours: saved.tours === true,
      learningMode: saved.learningMode === true,
      toursSeen: strings(saved.toursSeen),
      lessonsDone: strings(saved.lessonsDone),
    };
  } catch {
    return EMPTY;
  }
}

/** Returns the same object until the saved text changes, as `useSyncExternalStore` requires. */
let cachedRaw: string | null | undefined;
let cached = EMPTY;
function readPrefs(): LearnPrefs {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

export function updatePrefs(change: Partial<LearnPrefs> | ((prefs: LearnPrefs) => Partial<LearnPrefs>)) {
  const current = readPrefs();
  const next = { ...current, ...(typeof change === "function" ? change(current) : change) };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** A learner starts with tours and learning mode on; a pro starts with both off. */
export function chooseRole(role: Role) {
  updatePrefs({ role, tours: role === "learner", learningMode: role === "learner" });
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** Null on the server and until the browser has read the saved preferences, so nothing depends on a guess. */
export function useLearnPrefs(): LearnPrefs | null {
  return useSyncExternalStore(subscribe, readPrefs, () => null);
}
