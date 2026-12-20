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
  const openSheet = async () => {
    setOpen(true); setNote("");
    void linkOf();
    if (!friends) { const { data } = await supabaseBrowser().rpc("my_friends"); setFriends(Array.isArray(data) ? data : []); }
  };
  const [sent, setSent] = useState<Set<string>>(new Set()); const [linkFor, setLinkFor] = useState<string | null>(null);
  const linkOf = async () => {
    if (linkFor) return linkFor;
    const sb = supabaseBrowser();
    const u = new URL(path.startsWith("http") ? new URL(path).pathname + new URL(path).search : path, window.location.origin);
    u.searchParams.delete("sc"); u.searchParams.delete("by");
    const clean = u.pathname + u.search;
    const { data: code } = await sb.rpc("share_link_make", { p_path: clean, p_label: label });
    const link = typeof code === "string" ? `/s/${code}` : clean; setLinkFor(link); return link;
  };
  const invite = async (id: string) => {
    if (sent.has(id) || pick.has(id)) return;
    setPick((p) => new Set(p).add(id)); setNote("");
    const link = await linkOf();
    const { error } = await supabaseBrowser().rpc("invite_friends", { p_ids: [id], p_title: label, p_link: link });
    setPick((p) => { const n = new Set(p); n.delete(id); return n; });
    if (error) { setNote("Could not send. Try again."); return; }
    setSent((p) => new Set(p).add(id));
  };
  return <><button type="button" disabled={disabled} onClick={go} aria-label={`Share ${label}`} className={`${className} inline-flex items-center justify-center gap-2`}><Icon name="share" size={20} />{compact ? (done ? "Copied" : null) : done ? "Copied" : "Share"}</button>
    <button type="button" disabled={disabled} onClick={openSheet} aria-label="Send to friends in the app" className={`${className} inline-flex items-center justify-center gap-2`}><Icon name="friends" size={20} />{compact ? null : "Friends"}</button>
    {open && <div className="fixed inset-0 z-[140] flex items-end justify-center bg-black/50" onClick={() => setOpen(false)}>
      <div className="w-full max-w-md rounded-t-3xl bg-paper p-5 text-ink" style={{ paddingBottom: "calc(20px + env(safe-area-inset-bottom, 0px))" }} data-x="" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold">Invite friends</h3>
        <p className="mb-3 text-sm text-muted">They get a notification and open it right here in the app.</p>
        <div className="max-h-72 overflow-y-auto">
          {friends === null ? <p className="py-6 text-center text-muted">Loading</p> : friends.length === 0 ? <p className="py-6 text-center text-muted">Follow someone to invite them.</p> : friends.map(f => (
            <div key={f.id} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2">
              <Avatar avatar={f.avatar} name={f.name} size={44} />
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{f.name}</span><span className="block truncate text-xs text-muted">@{f.username}</span></span>
              <button type="button" onClick={() => invite(f.id)} disabled={sent.has(f.id) || pick.has(f.id)} className="rounded-full px-4 min-h-10 text-sm font-black text-white" style={{ background: sent.has(f.id) ? "var(--color-ok)" : "var(--color-info)", opacity: pick.has(f.id) ? 0.6 : 1 }}>{sent.has(f.id) ? "Invited" : pick.has(f.id) ? "Sending" : "Invite"}</button>
            </div>))}
        </div>
        <div className="mt-3 border-t-2 border-line pt-3"><p className="mb-2 text-sm font-black text-muted">Invite outside the app</p>
          <div className="grid grid-cols-4 gap-2 text-center text-xs font-black">{(() => { const u = linkFor ? `${window.location.origin}${linkFor}` : ""; const t = encodeURIComponent(`Try this on Xenia Sprint: ${label}`); const e = encodeURIComponent(u); return [
            ["WhatsApp", `https://wa.me/?text=${t}%20${e}`, "#25D366"], ["Telegram", `https://t.me/share/url?url=${e}&text=${t}`, "#229ED9"], ["X", `https://twitter.com/intent/tweet?text=${t}&url=${e}`, "#111111"], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${e}`, "#1877F2"]].map(([n, h, c]) => <a key={n} href={u ? h : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!u} className="rounded-2xl py-3 text-white" style={{ background: c, opacity: u ? 1 : 0.5 }}>{n}</a>); })()}</div>
          <button type="button" onClick={go} className="mt-2 w-full min-h-11 rounded-2xl border-2 border-line font-black">{done ? "Copied" : "Copy link or use phone share"}</button></div>
        {note && <p className="mt-2 text-sm text-muted">{note}</p>}
        <button type="button" onClick={() => setOpen(false)} className="mt-3 w-full min-h-12 font-black text-muted">Done</button>
      </div>
    </div>}</>;
}
