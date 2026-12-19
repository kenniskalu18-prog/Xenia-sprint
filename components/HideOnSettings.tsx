"use client";
import { usePathname } from "next/navigation";

/** The top bar (profile picture, streak, bell) shows on the home map only. Every other page is a clean full page. */
export function HideOnSettings({ children }: { children: React.ReactNode }) {
  const p = usePathname() ?? "";
  if (p !== "/learn") return null;
  return <>{children}</>;
}
