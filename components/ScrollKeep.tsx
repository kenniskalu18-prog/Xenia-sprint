"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Remembers how far a page was scrolled and puts it back when the person returns, instead of jumping to the top. */
export function ScrollKeep() {
  const path = usePathname() ?? "";
  useEffect(() => {
    const key = `xs-scroll-${path}`;
    try { const y = Number(sessionStorage.getItem(key)); if (y > 0) requestAnimationFrame(() => window.scrollTo(0, y)); } catch { /* ignore */ }
    let t: ReturnType<typeof setTimeout> | null = null;
    const save = () => { if (t) clearTimeout(t); t = setTimeout(() => { try { sessionStorage.setItem(key, String(window.scrollY)); } catch { /* ignore */ } }, 120); };
    window.addEventListener("scroll", save, { passive: true });
    return () => { window.removeEventListener("scroll", save); if (t) clearTimeout(t); try { sessionStorage.setItem(key, String(window.scrollY)); } catch { /* ignore */ } };
  }, [path]);
  return null;
}
