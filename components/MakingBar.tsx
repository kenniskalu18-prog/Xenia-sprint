"use client";
import { createPortal } from "react-dom";
/** Full-screen progress card shown while questions are being made, so the screen never just goes quiet. */
export function MakingBar({ pct, label }: { pct: number; label: string }) {
  if (typeof document === "undefined") return null;
  return createPortal(<div className="fixed inset-0 z-[150] grid place-items-center bg-black/55 px-6" role="status" aria-live="polite">
    <div className="w-full max-w-sm rounded-3xl bg-paper p-6 text-ink shadow-2xl">
      <p className="text-lg font-black">Making your questions</p>
      <p className="mt-1 text-sm font-semibold text-muted">{label}</p>
      <div className="mt-4 h-4 overflow-hidden rounded-full bg-line" aria-hidden><div className="h-full rounded-full" style={{ width: `${Math.max(4, Math.min(100, pct))}%`, background: "var(--color-ok)", transition: "width .35s ease" }} /></div>
      <p className="mt-2 text-right text-xs font-black text-muted">{Math.round(pct)}%</p>
    </div></div>, document.body);
}
export const tick = (ms = 120) => new Promise<void>((r) => setTimeout(r, ms));
