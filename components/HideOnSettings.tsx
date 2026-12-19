"use client";
import { usePathname } from "next/navigation";

/** Renders its children everywhere except on the Settings screens, which have their own plain header. */
export function HideOnSettings({ children }: { children: React.ReactNode }) {
  const p = usePathname() ?? "";
  if (p === "/compete" || p === "/settings" || p.startsWith("/settings/")) return null;
  return <>{children}</>;
}
