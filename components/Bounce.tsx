"use client";
import { useEffect } from "react";
/** Shown instead of an error page: it quietly takes the learner back to the page they came from. */
export function Bounce({ retry }: { retry?: () => void }) {
  useEffect(() => {
    const key = `xs-bounce:${location.pathname}${location.search}`;
    let tried = false; try { tried = sessionStorage.getItem(key) === "1"; sessionStorage.setItem(key, "1"); setTimeout(() => sessionStorage.removeItem(key), 8000); } catch { /* ignore */ }
    const t = setTimeout(() => {
      if (retry && !tried) { retry(); return; }
      if (history.length > 1) history.back(); else location.replace("/");
    }, 250);
    return () => clearTimeout(t);
  }, [retry]);
  return (<main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", background: "var(--color-snow, #fff)", color: "var(--color-muted, #6b7280)", fontWeight: 800 }}>
    <p role="status">Opening the last page...</p></main>);
}
