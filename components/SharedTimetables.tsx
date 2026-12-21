"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";
import { load, save, DAYS, fmt, endOf, type Session } from "@/lib/planner";

type Plan = { course: string; goal: string; days: number[]; start: string; mins: number; remind: number | null };
type M = { id: string; name: string; username: string; avatar: string | null };
type T = { id: string; name: string; code: string; mine: boolean; sessions: Plan[]; members: M[] };
type F = { id: string; name: string; username: string; avatar: string | null };
const ds = (d: number[]) => d.map((x) => DAYS[x].slice(0, 3)).join(", ");

/** Shared timetables: your own planner stays as it is. Join a timetable with a code and its sessions are added beside yours; leave and they go again. */
export function SharedTimetables({ userId, initialCode }: { userId: string; initialCode: string }) {
  const sb = supabaseBrowser();
  const [list, setList] = useState<T[] | null>(null);
  const [sent, setSent] = useState<{ id: string; title: string; accepted: boolean; to_name: string }[]>([]);
  const [code, setCode] = useState(initialCode), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const [make, setMake] = useState(false), [invFor, setInvFor] = useState<T | null>(null);
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2600); };

  /** Keep the planner in step: every timetable I belong to has its sessions in my planner, and ones I left are removed. */
  const sync = useCallback((l: T[]) => {
    const d = load(userId); const keep = new Set(l.map((t) => t.id));
    let sessions = d.sessions.filter((s) => !s.tt || keep.has(s.tt));
    for (const t of l) { const have = sessions.filter((s) => s.tt === t.id);
      const fresh = t.sessions.map((p, i): Session => ({ id: `tt-${t.id.slice(0, 8)}-${i}`, ...p, tt: t.id }));
      if (JSON.stringify(have.map(({ id, course, goal, days, start, mins, remind }) => ({ id, course, goal, days, start, mins, remind }))) !== JSON.stringify(fresh.map(({ id, course, goal, days, start, mins, remind }) => ({ id, course, goal, days, start, mins, remind })))) sessions = [...sessions.filter((s) => s.tt !== t.id), ...fresh]; }
    if (sessions.length !== d.sessions.length || sessions.some((s, i) => s !== d.sessions[i])) save(userId, { ...d, sessions });
  }, [userId]);
  const pull = useCallback(async () => { const { data } = await sb.rpc("tt_list"); const l = Array.isArray(data) ? (data as T[]) : []; setList(l); sync(l); const { data: sn } = await sb.rpc("shared_sent"); setSent(Array.isArray(sn) ? sn : []); }, [sb, sync]);
  useEffect(() => { void pull(); }, [pull]);

  const join = async (c = code) => {
    if (c.trim().length < 4) { flash("Enter the code"); return; }
    setBusy(true); const { data } = await sb.rpc("tt_join", { p_code: c.trim() }); setBusy(false);
    const r = data as { ok: boolean; why?: string; name?: string } | null;
    if (r?.ok) { setCode(""); flash(`Joined ${r.name}. Its sessions are now in your planner.`); await pull(); } else flash(r?.why ?? "Could not join");
  };
  const leave = async (t: T) => { if (!confirm(t.mine ? `Delete "${t.name}" for everyone?` : `Leave "${t.name}"? Its sessions leave your planner. Your own sessions stay.`)) return; await sb.rpc("tt_leave", { p_id: t.id }); await pull(); };
  const link = (t: T) => `${location.origin}/planner/shared?code=${t.code}`;
  const share = async (t: T) => {
    const text = `Join my timetable "${t.name}" on Xenia Sprint. Code: ${t.code}`;
    try { if (navigator.share) { await navigator.share({ text, url: link(t) }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text} ${link(t)}`); flash("Invite link copied"); } catch { /* ignore */ }
  };
  const refresh = async (t: T) => {
    const mine = load(userId).sessions.filter((s) => !s.tt && !s.pid).map(({ course, goal, days, start, mins, remind }): Plan => ({ course, goal, days, start, mins, remind }));
    if (!mine.length) { flash("Your own timetable is empty"); return; }
    if (!confirm(`Replace the sessions of "${t.name}" with your own ${mine.length} session${mine.length === 1 ? "" : "s"}?`)) return;
    await sb.rpc("tt_update", { p_id: t.id, p_sessions: mine }); await pull(); flash("Timetable updated for everyone");
  };

  return (<div className="max-w-xl mx-auto space-y-4">
    <div className="flex items-center gap-3"><Link href="/planner" aria-label="Back to planner" className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></Link>
      <div className="min-w-0 flex-1"><h1 className="text-2xl">Shared timetables</h1><p className="text-xs font-bold text-muted">Your own timetable stays yours. Join others and their sessions appear beside it.</p></div></div>

    {sent.length > 0 && <div className="rounded-2xl border-2 border-line bg-paper p-3 space-y-2">
      <p className="text-sm font-black">Sent to friends</p>
      {sent.map((x) => <div key={x.id} className="flex items-center justify-between gap-2 text-sm"><span className="min-w-0 truncate font-bold">{x.title} to {x.to_name}</span><span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-black ${x.accepted ? "bg-ok/15 text-ok" : "bg-snow text-muted"}`}>{x.accepted ? "Added to their planner" : "Waiting"}</span></div>)}
    </div>}

    <div className="rounded-2xl border-2 border-line bg-paper p-3 space-y-2">
      <p className="text-sm font-black">Join with a code</p>
      <div className="flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))} placeholder="Timetable code" aria-label="Timetable code" className="input flex-1 tracking-widest font-black" />
        <button type="button" onClick={() => join()} disabled={busy} className="rounded-xl px-5 min-h-12 font-black text-white" style={{ background: "var(--color-info)" }}>Join</button></div>
    </div>
    <button type="button" onClick={() => setMake(true)} className="w-full rounded-2xl min-h-12 font-black text-white" style={{ background: "var(--color-ok)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-ok) 70%, black)" }}>Share my timetable as a new group</button>
    {msg && <p className="text-center text-sm font-black text-info" role="status">{msg}</p>}

    {list === null ? <p className="text-center font-bold text-muted py-6">Loading...</p> : list.length === 0 ? <p className="text-center font-bold text-muted py-6">You have not joined a shared timetable yet.</p> :
      <ul className="space-y-3">{list.map((t) => (<li key={t.id} className="rounded-2xl border-2 border-b-4 border-line bg-paper p-3 space-y-2">
        <div className="flex items-start gap-2"><div className="min-w-0 flex-1"><p className="truncate text-lg font-black">{t.name}</p><p className="text-xs font-bold text-muted">{t.members.length} member{t.members.length === 1 ? "" : "s"} · code <b className="tracking-widest">{t.code}</b>{t.mine ? " · you own this" : ""}</p></div></div>
        <div className="flex -space-x-2">{t.members.slice(0, 8).map((m) => <span key={m.id} className="rounded-full border-2 border-paper"><Avatar avatar={m.avatar} name={m.name} size={30} /></span>)}{t.members.length > 8 && <span className="grid size-[34px] place-items-center rounded-full border-2 border-paper bg-snow text-xs font-black">+{t.members.length - 8}</span>}</div>
        {t.sessions.length === 0 ? <p className="text-sm font-bold text-muted">No sessions yet.</p> : <ul className="space-y-1">{t.sessions.map((s, i) => <li key={i} className="rounded-xl bg-snow px-3 py-1.5 text-sm font-bold"><span className="font-black">{s.course}</span>{s.goal ? `: ${s.goal}` : ""}<span className="block text-xs text-muted">{ds(s.days)} · {fmt(s.start)} to {fmt(endOf({ ...s, id: "x" }))}</span></li>)}</ul>}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onClick={() => setInvFor(t)} className="rounded-xl min-h-11 border-2 border-line font-black">Invite friends</button>
          <button type="button" onClick={() => share(t)} className="rounded-xl min-h-11 border-2 border-line font-black">Share link</button>
          {t.mine && <button type="button" onClick={() => refresh(t)} className="rounded-xl min-h-11 border-2 border-line font-black text-info">Update sessions</button>}
          <button type="button" onClick={() => leave(t)} className="rounded-xl min-h-11 border-2 border-line font-black text-bad-dark">{t.mine ? "Delete" : "Leave"}</button>
        </div></li>))}</ul>}
    {make && <Make userId={userId} onClose={() => setMake(false)} onDone={async (m) => { setMake(false); flash(m); await pull(); }} />}
    {invFor && <Invite t={invFor} onClose={() => setInvFor(null)} />}
  </div>);
}

function Make({ userId, onClose, onDone }: { userId: string; onClose: () => void; onDone: (m: string) => void }) {
  const sb = supabaseBrowser(); const [name, setName] = useState(""); const [sessions, setSessions] = useState<Session[]>([]); const [pick, setPick] = useState<Set<string>>(new Set()); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { const s = load(userId).sessions.filter((x) => !x.tt && !x.pid); setSessions(s); setPick(new Set(s.map((x) => x.id))); }, [userId]);
  const go = async () => {
    const chosen = sessions.filter((s) => pick.has(s.id)).map(({ course, goal, days, start, mins, remind }) => ({ course, goal, days, start, mins, remind }));
    setBusy(true); const { data } = await sb.rpc("tt_create", { p_name: name, p_sessions: chosen }); setBusy(false);
    const r = data as { ok: boolean; why?: string } | null; if (r?.ok) onDone("Shared timetable created. Invite friends from its card."); else setErr(r?.why ?? "Could not create it");
  };
  return (<div className="fixed inset-0 z-[140] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
    <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-paper border-2 border-line p-4 space-y-3 max-h-[85dvh] overflow-y-auto" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="New shared timetable">
      <p className="text-lg font-black">New shared timetable</p>
      <input value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} placeholder="Name, for example Anatomy revision group" aria-label="Timetable name" className="input w-full" />
      {sessions.length === 0 ? <p className="text-sm font-bold text-muted">Add study sessions to your <Link href="/planner" className="text-info font-black">planner</Link> first, or create the group empty and have the sessions added later.</p> : <>
        <p className="text-sm font-black">Sessions to include</p>
        <ul className="space-y-1.5">{sessions.map((s) => <li key={s.id}><label className="flex items-center gap-3 rounded-xl border-2 border-line p-2 text-sm font-bold"><input type="checkbox" checked={pick.has(s.id)} onChange={() => setPick((o) => { const n = new Set(o); if (n.has(s.id)) n.delete(s.id); else n.add(s.id); return n; })} /><span className="min-w-0"><span className="font-black">{s.course}</span>{s.goal ? `: ${s.goal}` : ""}<span className="block text-xs text-muted">{ds(s.days)} · {fmt(s.start)}</span></span></label></li>)}</ul></>}
      {err && <p className="text-sm font-bold text-bad" role="alert">{err}</p>}
      <button type="button" onClick={go} disabled={busy || name.trim().length < 2} className="w-full rounded-2xl min-h-12 font-black text-white disabled:opacity-50" style={{ background: "var(--color-ok)" }}>Create</button>
      <button type="button" onClick={onClose} className="w-full min-h-11 font-black text-muted">Cancel</button>
    </div></div>);
}

function Invite({ t, onClose }: { t: T; onClose: () => void }) {
  const sb = supabaseBrowser(); const [friends, setFriends] = useState<F[] | null>(null); const [sent, setSent] = useState<Set<string>>(new Set()); const [q, setQ] = useState("");
  useEffect(() => { sb.rpc("my_friends").then(({ data }) => setFriends(Array.isArray(data) ? (data as F[]) : [])); }, [sb]);
  const send = async (f: F) => { setSent((o) => new Set(o).add(f.id)); await sb.rpc("tt_invite", { p_id: t.id, p_users: [f.id] }); };
  const inside = new Set(t.members.map((m) => m.id));
  return (<div className="fixed inset-0 z-[140] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
    <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-paper border-2 border-line p-4 space-y-3 max-h-[85dvh] overflow-y-auto" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Invite friends to this timetable">
      <p className="text-lg font-black">Invite to {t.name}</p>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your friends" aria-label="Search friends" className="input w-full" />
      {friends === null ? <p className="text-sm font-bold text-muted">Loading...</p> : friends.length === 0 ? <p className="text-sm font-bold text-muted">Follow someone first, or share the link from the timetable card.</p> :
        <ul className="space-y-2">{friends.filter((f) => !inside.has(f.id) && (!q.trim() || `${f.name} ${f.username}`.toLowerCase().includes(q.trim().toLowerCase()))).map((f) => <li key={f.id} className="flex items-center gap-3 rounded-2xl border-2 border-line p-2"><Avatar avatar={f.avatar} name={f.name} size={40} /><span className="min-w-0 flex-1 truncate font-black">{f.name}</span>
          <button type="button" disabled={sent.has(f.id)} onClick={() => send(f)} className="rounded-full px-4 min-h-9 text-sm font-black text-white" style={{ background: sent.has(f.id) ? "var(--color-ok)" : "var(--color-info)" }}>{sent.has(f.id) ? "Invited" : "Invite"}</button></li>)}</ul>}
      <button type="button" onClick={onClose} className="w-full min-h-11 font-black text-muted">Close</button>
    </div></div>);
}
