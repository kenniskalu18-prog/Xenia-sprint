"use client";
import { useState } from "react";
import { Icon } from "@/components/Icons";
import { Avatar } from "@/components/Avatar";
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
  const [open, setOpen] = useState(false);
  const [friends, setFriends] = useState<{ id: string; name: string; username: string; avatar: string | null }[] | null>(null);
  const [pick, setPick] = useState<Set<string>>(new Set());
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const openSheet = async () => {
    setOpen(true); setNote("");
    if (!friends) { const { data } = await supabaseBrowser().rpc("my_friends"); setFriends(Array.isArray(data) ? data : []); }
  };
  const send = async () => {
    if (!pick.size || busy) return;
    setBusy(true);
    const sb = supabaseBrowser();
    const u = new URL(path.startsWith("http") ? new URL(path).pathname + new URL(path).search : path, window.location.origin);
    u.searchParams.delete("sc"); u.searchParams.delete("by");
    const clean = u.pathname + u.search;
    const { data: code } = await sb.rpc("share_link_make", { p_path: clean, p_label: label });
    const link = typeof code === "string" ? `/s/${code}` : clean;
    const { data, error } = await sb.rpc("invite_friends", { p_ids: [...pick], p_title: label, p_link: link });
    setBusy(false);
    if (error) { setNote("Could not send. Try again."); return; }
    setNote(`Sent to ${data} friend${data === 1 ? "" : "s"}.`); setPick(new Set());
    setTimeout(() => setOpen(false), 1200);
  };
  const toggle = (id: string) => setPick(p => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return <><button type="button" disabled={disabled} onClick={go} aria-label={`Share ${label}`} className={`${className} inline-flex items-center justify-center gap-2`}><Icon name="share" size={20} />{compact ? (done ? "Copied" : null) : done ? "Copied" : "Share"}</button>
    <button type="button" disabled={disabled} onClick={openSheet} aria-label="Send to friends in the app" className={`${className} inline-flex items-center justify-center gap-2`}><Icon name="friends" size={20} />{compact ? null : "Friends"}</button>
    {open && <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50" onClick={() => setOpen(false)}>
      <div className="w-full max-w-md rounded-t-3xl bg-paper p-5 pb-8 text-ink" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold">Invite friends</h3>
        <p className="mb-3 text-sm text-muted">They get a notification and open it right here in the app.</p>
        <div className="max-h-72 overflow-y-auto">
          {friends === null ? <p className="py-6 text-center text-muted">Loading</p> : friends.length === 0 ? <p className="py-6 text-center text-muted">Follow someone to invite them.</p> : friends.map(f => (
            <button key={f.id} type="button" onClick={() => toggle(f.id)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left">
              <Avatar avatar={f.avatar} name={f.name} size={40} />
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{f.name}</span><span className="block truncate text-xs text-muted">@{f.username}</span></span>
              <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-line text-xs" style={pick.has(f.id) ? { background: "var(--color-ok)", borderColor: "var(--color-ok)", color: "#fff" } : undefined}>{pick.has(f.id) ? "✓" : ""}</span>
            </button>))}
        </div>
        {note && <p className="mt-2 text-sm text-muted">{note}</p>}
        <button type="button" disabled={!pick.size || busy} onClick={send} className="btn mt-3 w-full disabled:opacity-50">{busy ? "Sending" : `Send to ${pick.size || ""} friend${pick.size === 1 ? "" : "s"}`}</button>
      </div>
    </div>}</>;
}
