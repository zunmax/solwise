"use client";

import { isAddress } from "@solana/kit";
import { usePathname, useSearchParams } from "next/navigation";
import { NavList } from "./NavList";

export function ActiveNav() {
  const pathname = usePathname();
  const section = useSearchParams().get("section");
  /** Only the wallet open in the URL carries over, and only a real Solana address; every other page links to the empty address form. */
  const inPath = pathname.match(/^\/wallet\/([^/]+)/)?.[1];
  const open = inPath && isAddress(decodeURIComponent(inPath)) ? inPath : null;

  return <NavList activePath={pathname} activeSection={section} wallet={open} />;
}
