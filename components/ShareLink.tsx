"use client";
import { useState } from "react";
import { Icon } from "@/components/Icons";

/** Sends a link to this exact quiz or deck, so a friend can open the same one. */
export function ShareLink({ path, label, disabled = false, className = "btn !min-h-12" }: { path: string; label: string; disabled?: boolean; className?: string }) {
  const [done, setDone] = useState(false);
  const go = async () => {
    const url = path.startsWith("http") ? path : `${window.location.origin}${path}`;
    const text = `Try this on Xenia Sprint: ${label}`;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* ignore */ }
  };
  return <button type="button" disabled={disabled} onClick={go} aria-label={`Share ${label}`} className={`${className} inline-flex items-center justify-center gap-2`}><Icon name="share" size={20} />{done ? "Copied" : "Share"}</button>;
}
