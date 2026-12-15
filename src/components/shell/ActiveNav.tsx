"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { NavList } from "./NavList";

export function ActiveNav() {
  const pathname = usePathname();
  const section = useSearchParams().get("section");
  return <NavList activePath={pathname} activeSection={section} />;
}
