"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";

type F = { id: string; name: string; username: string; avatar: string | null };
/** Bottom sheet: pick friends and send them a copy of a notebook, note or timetable. */
export function SendToFriends({ kind, title, build, onClose }: { kind: "book" | "note" | "timetable"; title: string; build: () => Promise<unknown> | unknown; onClose: () => void }) {
  const [friends, setFriends] = useState<F[] | null>(null); const [sent, setSent] = useState<Set<string>>(new Set()); const [busy, setBusy] = useState<string | null>(null); const [err, setErr] = useState(""); const [q, setQ] = useState("");
  useEffect(() => { supabaseBrowser().rpc("my_friends").then(({ data }) => setFriends(Array.isArray(data) ? (data as F[]) : [])); }, []);
  const send = async (id: string) => {
    if (sent.has(id) || busy) return; setBusy(id); setErr("");
    try {
      const payload = await build();
      const { error } = await supabaseBrowser().rpc("share_item", { p_to: [id], p_kind: kind, p_title: title, p_payload: payload });
      if (error) setErr(error.message); else setSent((s) => new Set(s).add(id));
    } catch { setErr("Could not send that"); }
    setBusy(null);
  };
  if (typeof document === "undefined") return null;
  return createPortal(<div className="fixed inset-0 z-[140] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
    <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-paper border-2 border-line p-4 space-y-3 max-h-[80dvh] overflow-y-auto" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Send to friends">
      <div className="flex items-center gap-2"><div className="min-w-0 flex-1"><p className="text-lg font-black">Send to a friend</p><p className="text-xs font-bold text-muted truncate">{title}. They get their own copy to edit.</p></div>
        <button type="button" aria-label="Close" onClick={onClose} className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="close" size={18} /></button></div>
      {friends === null ? <p className="text-sm font-bold text-muted py-4 text-center">Loading...</p> : friends.length === 0 ? <p className="text-sm font-bold text-muted py-4 text-center">Follow someone first, then you can send them things.</p> :
        <><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your friends" aria-label="Search friends" className="input w-full" /><ul className="space-y-2">{friends.filter((f) => !q.trim() || `${f.name} ${f.username}`.toLowerCase().includes(q.trim().toLowerCase())).map((f) => <li key={f.id} className="flex items-center gap-3 rounded-2xl border-2 border-line p-2">
          <Avatar avatar={f.avatar} name={f.name} size={40} /><span className="flex-1 min-w-0 truncate font-black">{f.name}</span>
          <button type="button" onClick={() => send(f.id)} disabled={busy === f.id || sent.has(f.id)} className="rounded-xl px-4 min-h-10 font-black text-white disabled:opacity-70" style={{ background: sent.has(f.id) ? "var(--color-ok)" : "var(--color-info)" }}>{sent.has(f.id) ? "Sent" : busy === f.id ? "..." : "Send"}</button></li>)}</ul></>}
      {err && <p className="text-sm font-bold text-bad" role="alert">{err}</p>}
    </div></div>, document.body);
}
