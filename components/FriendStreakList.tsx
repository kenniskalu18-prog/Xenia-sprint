"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";
import { Bee } from "@/components/Bee";
import { supabaseBrowser } from "@/lib/supabase/client";

export type FS = { id: string; name: string; avatar: string | null; username: string; streak: number; broken?: number; me_today?: boolean; they_today?: boolean };
const SLOTS = 5;
const Flame = ({ on }: { on: boolean }) => (<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><path d="M12 2c1 3.500 5 5.500 5 10a5 5 0 0 1-10 0c0-2 1-3.200 2-4.200C9 10 10 11 11 11c0-3-.800-5.500 1-9z" fill={on ? "#FF9600" : "var(--color-muted)"} opacity={on ? 1 : 0.6} /></svg>);

/** Friend Streaks as a simple list: friends with their streak, empty slots to invite more, and an Edit mode to remove people. */
export function FriendStreakList({ list, username, name }: { list: FS[]; username: string; name: string }) {
  const router = useRouter();
  const [edit, setEdit] = useState(false), [msg, setMsg] = useState(""), [busy, setBusy] = useState("");
  const invite = async () => {
    const url = `${window.location.origin}/invite/${username}`;
    const text = `Follow ${name.split(" ")[0]} on Xenia Sprint and let's build a Friend Streak.`;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`); setMsg("Invite link copied"); setTimeout(() => setMsg(""), 1800); } catch { /* ignore */ }
  };
  type Who = { id: string; name: string; avatar: string | null; tag: string };
  const [sheet, setSheet] = useState<Who[] | null>(null), [sent, setSent] = useState<Set<string>>(new Set()), [tab, setTab] = useState("All");
  const openSheet = async () => { setTab("All"); const { data } = await supabaseBrowser().rpc("streak_invitables"); setSheet(((data as Who[]) ?? []).filter((w) => !list.some((f) => f.id === w.id))); };
  const sendOne = async (id: string) => { if (sent.has(id)) return; setSent((p) => new Set(p).add(id)); const { data } = await supabaseBrowser().rpc("streak_invite", { p_users: [id] }); if (!(data as { ok: boolean } | null)?.ok) setSent((p) => { const n = new Set(p); n.delete(id); return n; }); };
  const [ask, setAsk] = useState<FS | null>(null);
  const lostKey = (f: FS) => `xs-fsb-${f.id}-${f.broken}`;
  const [lost, setLost] = useState<FS | null>(null);
  // Shown once per broken run: the choice is also remembered on this device, so it never returns even if the server note is slow.
  useEffect(() => { const f = list.find((x) => (x.broken ?? 0) > 0 && x.streak === 0); let seen = false; try { seen = !!f && localStorage.getItem(lostKey(f)) === "1"; } catch { /* ignore */ } setLost(f && !seen ? f : null); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list]);
  const [nudged, setNudged] = useState<Record<string, string>>({});
  const closeLost = () => { if (lost) { try { localStorage.setItem(lostKey(lost), "1"); } catch { /* ignore */ } void supabaseBrowser().rpc("friend_streak_ack", { p_friend: lost.id }); } setLost(null); };
  const nudge = async (f: FS) => {
    setNudged((p) => ({ ...p, [f.id]: "..." }));
    const { data } = await supabaseBrowser().rpc("friend_nudge", { p_friend: f.id });
    const r = data as { ok: boolean; why?: string } | null;
    const w = r?.why ?? "";
    setNudged((p) => ({ ...p, [f.id]: r?.ok || /nudged them/i.test(w) ? "Nudged" : /already done/i.test(w) ? "Done" : "Try again" }));
  };
  const remove = async (f: FS) => {
    setAsk(null); setBusy(f.id); await supabaseBrowser().rpc("follow_user", { p_user: f.id, p_on: false }); setBusy(""); router.refresh();
  };
  const empty = Math.max(list.length < SLOTS ? SLOTS - list.length : 1, 0);
  return (<section aria-label="Friend Streaks" className="space-y-3">
    <div className="flex items-center"><h2 className="flex-1 text-xl font-black">Friend Streaks</h2>
      {list.length > 0 && <button type="button" onClick={() => setEdit(!edit)} className="px-2 py-1 text-sm font-black uppercase tracking-wide text-info">{edit ? "Done" : "Edit"}</button>}</div>
    <ul className="overflow-hidden rounded-2xl border-2 border-line bg-paper divide-y-2 divide-line">
      {list.map((f) => (<li key={f.id} className="flex items-center gap-3 px-4 py-3">
        <Link href={`/u/${f.username}`} className="flex min-w-0 flex-1 items-center gap-3"><Avatar avatar={f.avatar} name={f.name} size={52} />
          <span className="min-w-0"><span className="block truncate text-lg font-black">{f.name}</span>{f.streak > 0 ? <span className="flex items-center gap-1 text-sm font-black text-muted"><Flame on />{f.streak}</span> : <span className="block text-sm font-bold text-muted">{(f.broken ?? 0) > 0 ? "Streak broken" : "No streak yet"}</span>}</span></Link>
        {!edit && f.streak > 0 && f.me_today && !f.they_today && <button type="button" onClick={() => nudge(f)} disabled={!!nudged[f.id]} className="shrink-0 whitespace-nowrap rounded-full border-2 px-3 min-h-9 text-xs font-black uppercase tracking-wide" style={{ borderColor: "var(--color-info)", color: "var(--color-info)" }}>{nudged[f.id] && nudged[f.id] !== "..." ? nudged[f.id] : "Nudge"}</button>}
        {edit && <button type="button" aria-label={`Remove ${f.name}`} disabled={busy === f.id} onClick={() => setAsk(f)} className="grid size-8 place-items-center rounded-full text-white" style={{ background: "var(--color-bad)" }}><span className="block h-[3px] w-4 rounded bg-white" /></button>}
      </li>))}
      {!edit && Array.from({ length: empty }).map((_, i) => (<li key={`e${i}`}><button type="button" onClick={openSheet} className="flex w-full items-center gap-3 px-4 py-4 text-left"><span className="grid size-[52px] place-items-center rounded-full border-2 border-dashed text-muted" style={{ borderColor: "var(--color-muted)" }}><Icon name="plus" size={22} /></span><span className="text-lg font-black text-muted">Invite a friend</span></button></li>))}
    </ul>
    {sheet && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Invite to Friend Streak" onClick={() => setSheet(null)}>
      <div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left", maxHeight: "82vh", gridTemplateRows: "auto auto 1fr auto" }}>
        <h2 className="text-xl text-center">Invite to Friend Streak</h2>
        <div className="flex gap-2 overflow-x-auto">{["All", ...Array.from(new Set(sheet.map((x) => x.tag)))].map((t) => <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t} className="shrink-0 rounded-full border-2 px-4 min-h-9 text-sm font-black" style={{ borderColor: tab === t ? "var(--color-info)" : "var(--color-line)", color: tab === t ? "var(--color-info)" : "var(--color-ink)" }}>{t}</button>)}</div>
        <ul className="grid gap-2 overflow-y-auto overscroll-contain">{sheet.filter((x) => tab === "All" || x.tag === tab).length === 0 && <li className="py-6 text-center font-bold text-muted">Nobody to invite here yet. Use the link below.</li>}
          {sheet.filter((x) => tab === "All" || x.tag === tab).map((x) => { const on = sent.has(x.id); return (<li key={x.id} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-paper px-3 py-2"><Avatar avatar={x.avatar} name={x.name} size={40} /><span className="min-w-0 flex-1"><span className="block truncate font-black">{x.name}</span><span className="text-[11px] font-black uppercase tracking-wide text-muted">{x.tag}</span></span>
            <button type="button" onClick={() => sendOne(x.id)} disabled={on} className="rounded-full px-4 min-h-9 text-sm font-black text-white" style={{ background: on ? "var(--color-ok)" : "var(--color-info)" }}>{on ? "Invited" : "Invite"}</button></li>); })}</ul>
        <div className="grid gap-2"><button type="button" onClick={invite} className="btn btn-info w-full">Share an invite link</button><button type="button" onClick={() => setSheet(null)} className="w-full min-h-11 font-black text-muted">Close</button></div>
      </div></div>, document.body)}
    {lost && createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Friend Streak broken" style={{ background: "rgba(0,0,0,.55)" }} onClick={closeLost}>
      <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-2xl bg-paper rounded-t-3xl px-5 pt-5 space-y-4 text-center" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        <div className="grid place-items-center"><Bee pose="encourage" size={110} label="" /></div>
        <h2 className="text-2xl leading-tight">Your Friend Streak with {lost.name} has been broken</h2>
        <p className="font-semibold text-muted">You kept it going for {lost.broken} days. Do your day together today and start a new one.</p>
        <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => { closeLost(); router.push("/learn"); }}>START AGAIN</button>
        <button type="button" className="w-full min-h-12 font-black text-muted" onClick={closeLost}>Close</button>
      </div></div>, document.body)}
    {ask && createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Remove from Friend Streak" style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setAsk(null)}>
      <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-2xl bg-paper rounded-t-3xl px-5 pt-5 space-y-4 text-center" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        <div className="grid place-items-center"><Bee pose="encourage" size={110} label="" /></div>
        <h2 className="text-2xl leading-tight">{ask.streak > 0 ? `Wait! Removing ${ask.name} ends your ${ask.streak}-day Friend Streak` : `Remove ${ask.name}?`}</h2>
        <p className="font-semibold text-muted">{ask.streak > 0 ? "You built this streak together, and it cannot be brought back once it ends. Removing them also unfollows them. Stay friends to keep it going." : "This also unfollows them, and their lessons will leave your feed. You can follow again any time."}</p>
        <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setAsk(null)}>KEEP THE STREAK</button>
        <button type="button" className="w-full min-h-12 font-black text-bad-dark" onClick={() => remove(ask)}>Remove</button>
      </div></div>, document.body)}
    {msg && <p className="text-center text-sm font-black text-ok" role="status">{msg}</p>}
  </section>);
}
