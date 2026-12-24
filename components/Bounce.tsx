"use client";
import { useEffect, useState } from "react";
/** Shown instead of an error page. It loads the page again once (the usual cause is an app update), and never walks the learner backwards. */
export function Bounce({ error }: { error?: Error }) {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const key = `xs-again:${location.pathname}${location.search}`;
    let tried = false; try { tried = sessionStorage.getItem(key) === "1"; sessionStorage.setItem(key, "1"); setTimeout(() => sessionStorage.removeItem(key), 15000); } catch { /* ignore */ }
    fetch("/api/client-error", { method: "POST", keepalive: true, body: `${location.pathname} ${error?.name ?? "not-found"}: ${error?.message ?? ""} ${(error?.stack ?? "").slice(0, 300)}` }).catch(() => {});
    if (!tried) { location.reload(); return; }
    const t = setTimeout(() => setStuck(true), 0); return () => clearTimeout(t);
  }, [error]);
  return (<main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24, background: "var(--color-snow, #fff)", color: "var(--color-ink, #111)" }}>
    {stuck && <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
      <button type="button" className="btn btn-gold" onClick={() => location.reload()}>TRY AGAIN</button>
      <button type="button" style={{ fontWeight: 800, minHeight: 44 }} onClick={() => location.assign("/learn")}>Go to lessons</button></div>}
  </main>);
}
