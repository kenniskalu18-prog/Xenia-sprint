"use client";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Thin gold bar that starts the moment an internal link is tapped, so taps never feel dead. */
export function NavProgress() {
  const [on, setOn] = useState(false);
  const path = usePathname(), qs = useSearchParams().toString();
  useEffect(() => { setOn(false); }, [path, qs]);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      setOn(true);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return on ? <div className="navbar" role="progressbar" aria-label="Loading page" /> : null;
}
