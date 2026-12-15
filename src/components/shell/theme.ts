import { useSyncExternalStore } from "react";
import { THEME_CHANGE_EVENT as CHANGE_EVENT, THEME_STORAGE_KEY as STORAGE_KEY } from "./themeScript";

/** The visitor's theme, kept in this browser only. "system" follows the device's light or dark setting. */
export type ThemeChoice = "light" | "dark" | "system";

function readChoice(): ThemeChoice {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => event.key === STORAGE_KEY && onChange();
  addEventListener(CHANGE_EVENT, onChange);
  addEventListener("storage", onStorage);
  return () => {
    removeEventListener(CHANGE_EVENT, onChange);
    removeEventListener("storage", onStorage);
  };
}

/** The saved choice, or null while rendering on the server, where it cannot be read. */
export const useThemeChoice = () => useSyncExternalStore<ThemeChoice | null>(subscribe, readChoice, () => null);

/** Saves the choice; THEME_SCRIPT, listening for the change event, then sets the page's theme. */
export function setThemeChoice(choice: ThemeChoice) {
  if (choice === "system") localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, choice);
  dispatchEvent(new Event(CHANGE_EVENT));
}

/** Calls `onChange` whenever the page's theme changes, for drawings that read its colours. Returns a function that stops it. */
export function onThemeChange(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
