"use client";

import { isAddress } from "@solana/kit";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { NavList } from "./NavList";

/**
 * The last wallet opened, so the wallet links keep pointing at it from other sections. The key keeps the app's earlier
 * name, Bagcheck, so wallets saved before the rename are still found. */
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
  /** Only a real Solana address is remembered or used; a mistyped one must not take over the wallet links. */
  const inPath = pathname.match(/^\/wallet\/([^/]+)/)?.[1];
  const open = inPath && isAddress(decodeURIComponent(inPath)) ? inPath : null;
  const remembered = stored && isAddress(stored) ? stored : null;

  useEffect(() => {
    if (open) localStorage.setItem(WALLET_KEY, open);
  }, [open]);

  return <NavList activePath={pathname} activeSection={section} wallet={open ?? remembered} />;
}
