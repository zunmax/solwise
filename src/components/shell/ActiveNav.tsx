"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { NavList } from "./NavList";

/** The last wallet opened, so the wallet links keep pointing at it from other sections. */
const WALLET_KEY = "bagcheck:wallet";

const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
};

export function ActiveNav() {
  const pathname = usePathname();
  const section = useSearchParams().get("section");
  const stored = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(WALLET_KEY),
    () => null,
  );
  const open = pathname.match(/^\/wallet\/([^/]+)/)?.[1] ?? null;

  useEffect(() => {
    if (open) localStorage.setItem(WALLET_KEY, open);
  }, [open]);

  return <NavList activePath={pathname} activeSection={section} wallet={open ?? stored} />;
}
