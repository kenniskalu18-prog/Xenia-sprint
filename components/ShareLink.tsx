"use client";
import { useState } from "react";
import { Icon } from "@/components/Icons";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Sends a link to this exact quiz or deck, so a friend can open the same one. */
export function ShareLink({ path, label, disabled = false, className = "btn !min-h-12", compact = false }: { path: string; label: string; disabled?: boolean; className?: string; compact?: boolean }) {
  const [done, setDone] = useState(false);
  const go = async () => {
    let url = path.startsWith("http") ? path : `${window.location.origin}${path}`;
    if (!path.startsWith("http")) { const u = new URL(path, window.location.origin); u.searchParams.delete("sc"); u.searchParams.delete("by"); const clean = u.pathname + u.search; const { data } = await supabaseBrowser().rpc("share_link_make", { p_path: clean, p_label: label }); if (typeof data === "string") url = `${window.location.origin}/s/${data}`; }
    const text = `Try this on Xenia Sprint: ${label}`;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* ignore */ }
  };
  return <button type="button" disabled={disabled} onClick={go} aria-label={`Share ${label}`} className={`${className} inline-flex items-center justify-center gap-2`}><Icon name="share" size={20} />{compact ? (done ? "Copied" : null) : done ? "Copied" : "Share"}</button>;
}
