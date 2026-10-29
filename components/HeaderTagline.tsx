"use client";

import { usePathname } from "next/navigation";

export function HeaderTagline() {
  const path = usePathname();
  if (path === "/") return null;
  return <p className="header-tagline">Ridiculous questions. Serious prices.</p>;
}
