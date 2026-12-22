"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Re-reads the page from the server every few seconds while it is on screen, and when you come back to it, so changes such as a private account switching show at once. */
export function LiveRefresh({ every = 8000 }: { every?: number }) {
  const r = useRouter();
  useEffect(() => {
    const go = () => { if (document.visibilityState === "visible") r.refresh(); };
    const t = setInterval(go, every);
    document.addEventListener("visibilitychange", go); window.addEventListener("focus", go);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", go); window.removeEventListener("focus", go); };
  }, [r, every]);
  return null;
}
