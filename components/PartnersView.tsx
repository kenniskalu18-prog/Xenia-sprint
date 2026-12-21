"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";
import { load, save, ymd, addDays, weekStart, fmt, type Session } from "@/lib/planner";

type Plan = { course: string; goal: string; days: number[]; start: string; mins: number; remind: number | null };
type P = { id: string; status: "pending" | "active"; mine: boolean; plan: Plan[]; other: { id: string; name: string; username: string; avatar: string | null }; ticks: { u: string; day: string; s: string }[] };
type F = { id: string; name: string; username: string; avatar: string | null };
const DL = ["S", "M", "T", "W", "T", "F", "S"];

/** Reading partners: you and a friend share a plan, each tick shows on both sides, and both get the planner reminders. */
export function PartnersView({ userId }: { userId: string }) {
  const sb = supabaseBrowser();
  const [list, setList] = useState<P[] | null>(null); const [err, setErr] = useState(""); const [inv, setInv] = useState(false);
  const pull = useCallback(async () => {
    const { data } = await sb.rpc("partner_list"); const l = Array.isArray(data) ? (data as P[]) : []; setList(l);
    // An accepted plan appears in your own planner (same reminders) the first time you see it.
    const d = load(userId); let changed = false; let sessions = d.sessions;
    for (const p of l) if (p.status === "active" && !sessions.some((s) => s.pid === p.id)) {
      sessions = [...sessions, ...p.plan.map((s, i): Session => ({ id: `pt-${p.id.slice(0, 8)}-${i}`, course: s.course, goal: s.goal, days: s.days, start: s.start, mins: s.mins, remind: s.remind, pid: p.id, pk: String(i) }))]; changed = true;
    }
    if (changed) save(userId, { ...d, sessions });
  }, [sb, userId]);
  useEffect(() => { void pull(); }, [pull]);
  const respond = async (id: string, ok: boolean) => { setErr(""); await sb.rpc("partner_respond", { p_id: id, p_accept: ok }); await pull(); };
  const end = async (p: P) => { if (!confirm(`Stop reading with ${p.other.name}?`)) return; await sb.rpc("partner_end", { p_id: p.id }); const d = load(userId); save(userId, { ...d, sessions: d.sessions.map((s) => (s.pid === p.id ? { ...s, pid: undefined, pk: undefined } : s)) }); await pull(); };
  const [nmsg, setNmsg] = useState<Record<string, string>>({});
  const nudge = async (p: P) => { setNmsg((o) => ({ ...o, [p.id]: "..." })); const { data } = await sb.rpc("partner_nudge", { p_id: p.id }); const r = data as { ok: boolean; why?: string } | null; setNmsg((o) => ({ ...o, [p.id]: r?.ok || /nudged them/i.test(r?.why ?? "") ? "Nudged" : /already/i.test(r?.why ?? "") ? "Done" : "Try again" })); };
  const today = ymd(new Date());
  const ws = weekStart();
  return (<div className="max-w-xl mx-auto space-y-4">
    <div className="flex items-center gap-3"><Link href="/planner" aria-label="Back to planner" className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></Link>
      <div className="flex-1 min-w-0"><h1 className="text-2xl">Reading partners</h1><p className="text-xs font-bold text-muted">Study the same plan. You both get reminded and see each other tick it off.</p></div></div>
    <button type="button" onClick={() => setInv(true)} className="w-full rounded-2xl min-h-12 font-black text-white" style={{ background: "var(--color-ok)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-ok) 70%, black)" }}>Add a reading partner</button>
    {err && <p className="text-sm font-bold text-bad" role="alert">{err}</p>}
    {list === null ? <p className="text-center font-bold text-muted py-6">Loading...</p> : list.length === 0 ? <p className="text-center font-bold text-muted py-6">No partners yet. Pick a friend and a few sessions from your timetable.</p> :
      <ul className="space-y-3">{list.map((p) => {
        const mineT = p.ticks.filter((t) => t.u === userId); const theirT = p.ticks.filter((t) => t.u !== userId);
        return (<li key={p.id} className="rounded-3xl border-2 border-line bg-paper p-3 space-y-3">
          <div className="flex items-center gap-3"><Link href={`/u/${p.other.username}`}><Avatar avatar={p.other.avatar} name={p.other.name} size={44} /></Link><div className="flex-1 min-w-0"><p className="font-black truncate">{p.other.name}</p><p className="text-xs font-bold text-muted">{p.plan.length} session{p.plan.length === 1 ? "" : "s"} each week</p></div>
            {p.status === "pending" && !p.mine ? <div className="flex gap-2"><button type="button" onClick={() => respond(p.id, true)} className="rounded-xl px-4 min-h-10 font-black text-white" style={{ background: "var(--color-ok)" }}>Join</button><button type="button" onClick={() => respond(p.id, false)} className="rounded-xl px-3 min-h-10 font-black border-2 border-line text-muted">No</button></div>
              : p.status === "pending" ? <span className="text-xs font-black text-muted">Waiting</span> : <button type="button" onClick={() => end(p)} aria-label="Stop reading together" className="text-xs font-black text-bad">Stop</button>}</div>
          {p.status === "pending" && !p.mine && <ul className="text-sm font-bold text-muted space-y-0.5">{p.plan.map((s, i) => <li key={i}>{s.course} · {s.days.map((x) => "SMTWTFS"[x]).join(" ")} · {fmt(s.start)} · {s.mins} min</li>)}</ul>}
          {p.status === "active" && <>
            <div className="grid grid-cols-7 gap-1 text-center">{DL.map((l, dow) => {
              const day = ymd(addDays(ws, dow)); const planned = p.plan.map((s, i) => ({ s, i })).filter((x) => x.s.days.includes(dow));
              const dot = (ticks: typeof mineT) => { const n = planned.filter((x) => ticks.some((t) => t.day === day && t.s === String(x.i))).length; return planned.length === 0 ? "transparent" : n >= planned.length ? "var(--color-ok)" : n > 0 ? "var(--color-gold)" : "var(--color-line)"; };
              return (<div key={dow} className="space-y-1"><div className="text-[11px] font-black text-muted">{l}</div><div className="mx-auto size-5 rounded-full" style={{ background: dot(mineT) }} /><div className="mx-auto size-5 rounded-full" style={{ background: dot(theirT) }} /></div>);
            })}</div>
            <p className="text-xs font-bold text-muted">Top row is you. Bottom row is {p.other.name}. Green means everything that day is done. Tick sessions in your <Link href="/planner" className="text-info font-black">planner</Link>.</p>
            {mineT.some((t) => t.day === today) && !theirT.some((t) => t.day === today) && <button type="button" onClick={() => nudge(p)} disabled={!!nmsg[p.id]} className="w-full rounded-2xl border-2 min-h-11 font-black" style={{ borderColor: "var(--color-info)", color: "var(--color-info)" }}>{nmsg[p.id] && nmsg[p.id] !== "..." ? nmsg[p.id] : `Nudge ${p.other.name.split(" ")[0]} to study today`}</button>}</>}
        </li>);
      })}</ul>}
    {inv && <Invite userId={userId} onClose={() => setInv(false)} onDone={() => { setInv(false); void pull(); }} setErr={setErr} />}
  </div>);
}

function Invite({ userId, onClose, onDone, setErr }: { userId: string; onClose: () => void; onDone: () => void; setErr: (s: string) => void }) {
  const sb = supabaseBrowser(); const [friends, setFriends] = useState<F[] | null>(null); const [sessions, setSessions] = useState<Session[]>([]); const [pick, setPick] = useState<Set<string>>(new Set()); const [busy, setBusy] = useState(""); const [q, setQ] = useState(""); const [sentTo, setSentTo] = useState<Set<string>>(new Set()); const [copied, setCopied] = useState(false);
  useEffect(() => { sb.rpc("my_friends").then(({ data }) => setFriends(Array.isArray(data) ? (data as F[]) : [])); const s = load(userId).sessions.filter((x) => !x.pid); setSessions(s); setPick(new Set(s.map((x) => x.id))); }, [sb, userId]);
  const send = async (f: F) => {
    const chosen = sessions.filter((s) => pick.has(s.id)); if (!chosen.length) { setErr("Pick at least one session."); return; }
    setBusy(f.id); setErr("");
    const plan: Plan[] = chosen.map(({ course, goal, days, start, mins, remind }) => ({ course, goal, days, start, mins, remind }));
    const { data, error } = await sb.rpc("partner_invite", { p_to: f.id, p_plan: plan });
    setBusy("");
    if (error || typeof data !== "string") { setErr(error?.message ?? "Could not send that."); return; }
    const d = load(userId); const idx = new Map(chosen.map((s, i) => [s.id, String(i)]));
    save(userId, { ...d, sessions: d.sessions.map((s) => (idx.has(s.id) && !s.pid ? { ...s, pid: data, pk: idx.get(s.id) } : s)) }); setSentTo((o) => new Set(o).add(f.id));
  };
  return (<div className="fixed inset-0 z-[140] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
    <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-paper border-2 border-line p-4 space-y-3 max-h-[85dvh] overflow-y-auto" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Add a reading partner">
      <div className="flex items-center gap-2"><p className="flex-1 text-lg font-black">Add a reading partner</p><button type="button" aria-label="Close" onClick={() => (sentTo.size ? onDone() : onClose())} className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="close" size={18} /></button></div>
      {sessions.length === 0 ? <p className="text-sm font-bold text-muted">Add some study sessions to your <Link href="/planner" className="text-info font-black">planner</Link> first.</p> : <>
        <p className="text-sm font-black">Sessions to share</p>
        <ul className="space-y-1.5">{sessions.map((s) => <li key={s.id}><label className="flex items-center gap-3 rounded-xl border-2 border-line p-2 text-sm font-bold"><input type="checkbox" checked={pick.has(s.id)} onChange={() => setPick((o) => { const n = new Set(o); if (n.has(s.id)) n.delete(s.id); else n.add(s.id); return n; })} className="size-5" /><span className="flex-1 min-w-0 truncate">{s.course}{s.goal ? ` · ${s.goal}` : ""}</span><span className="text-xs text-muted">{s.days.map((x) => "SMTWTFS"[x]).join(" ")}</span></label></li>)}</ul>
        <p className="text-sm font-black pt-1">Invite friends</p>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your friends" aria-label="Search friends" className="input w-full" />
        {friends === null ? <p className="text-sm font-bold text-muted">Loading...</p> : friends.length === 0 ? <p className="text-sm font-bold text-muted">Follow someone first, or share the link below.</p> :
          <ul className="space-y-2">{friends.filter((f) => !q.trim() || `${f.name} ${f.username}`.toLowerCase().includes(q.trim().toLowerCase())).map((f) => <li key={f.id} className="flex items-center gap-3 rounded-2xl border-2 border-line p-2"><Avatar avatar={f.avatar} name={f.name} size={40} /><span className="flex-1 min-w-0 truncate font-black">{f.name}</span><button type="button" disabled={!!busy || sentTo.has(f.id)} onClick={() => send(f)} className="rounded-xl px-4 min-h-10 font-black text-white disabled:opacity-70" style={{ background: sentTo.has(f.id) ? "var(--color-ok)" : "var(--color-info)" }}>{sentTo.has(f.id) ? "Invited" : busy === f.id ? "Sending" : "Invite"}</button></li>)}</ul>}
        <p className="text-xs font-bold text-muted">You can invite as many partners as you like.</p>
        <p className="text-sm font-black pt-1">Not working? Reach them another way</p>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" className="rounded-xl min-h-11 border-2 border-line font-black" onClick={async () => { const url = `${location.origin}/planner/partners`; const txt = `Read with me on Xenia Sprint: ${url}`; try { if (navigator.share) await navigator.share({ text: txt, url }); else { await navigator.clipboard.writeText(txt); setCopied(true); } } catch { /* cancelled */ } }}>{copied ? "Link copied" : "Share link"}</button>
          <a className="rounded-xl min-h-11 border-2 border-line font-black grid place-items-center" href={`sms:?&body=${encodeURIComponent("Read with me on Xenia Sprint: " + (typeof location !== "undefined" ? location.origin : "") + "/planner/partners")}`}>Text</a><a className="rounded-xl min-h-11 border-2 border-line font-black grid place-items-center" href="tel:">Call</a></div></>}
    </div></div>);
}
