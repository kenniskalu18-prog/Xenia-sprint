"use client";
import { Padlock } from "@/components/Padlock";
import { FreeLimit, useFree } from "@/components/FreeLimit";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SendToFriends } from "@/components/SendToFriends";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icons";
import { TimetableBuilder, type PCourse } from "@/components/TimetableBuilder";
import { DAYS, toMin, type PlannerData, type Session, addDays, empty, endOf, fmt, hrs, load, onDay, save, weekStart, ymd } from "@/lib/planner";

type Course = PCourse;
const LEN = [30, 60, 90, 120, 180, 240];
const REM: [number | null, string][] = [[null, "No reminder"], [0, "At start time"], [10, "10 minutes before"], [30, "30 minutes before"], [60, "1 hour before"]];
const TONES = ["#7C3AED", "#0EA5E9", "#F59E0B", "#10B981", "#EF4444", "#EC4899"];
const uid = () => Math.random().toString(36).slice(2, 10);

export function Planner({ userId, courses }: { userId: string; courses: Course[] }) {
  const [all, setD] = useState<PlannerData>(empty);
  const free = useFree(); const [limit, setLimit] = useState("");
  // Without a plan the timetable is one subject on one day, for at most one hour box. Anything older stays saved, just not shown.
  const d = useMemo(() => (free ? { ...all, sessions: all.sessions.slice(0, 1).map((s) => ({ ...s, days: s.days.slice(0, 1), mins: Math.min(60, s.mins) })) } : all), [all, free]);
  const [ready, setReady] = useState(false);
  const today = new Date(); const ws = useMemo(() => weekStart(), []);
  const [sel, setSel] = useState(today.getDay());
  const [edit, setEdit] = useState<Session | null>(null);
  const [view, setView] = useState<"week" | "day">("day");
  const [perm, setPerm] = useState<string>("granted");
  useEffect(() => { { const l = load(userId); const seen = new Set<string>(); const u = l.sessions.filter((x) => { if (x.tt || x.pid) return true; const k = `${x.course}|${x.goal}|${[...x.days].sort().join(",")}|${x.start}|${x.mins}`; if (seen.has(k)) return false; seen.add(k); return true; }); if (u.length !== l.sessions.length) { const n = { ...l, sessions: u }; save(userId, n); setD(n); } else setD(l); } setReady(true); if (typeof Notification !== "undefined") setPerm(Notification.permission); else setPerm("unsupported"); }, [userId]);
  const [menu, setMenu] = useState(false);
  const [sendTt, setSendTt] = useState(false);
  const commit = (n: PlannerData) => { setD(n); save(userId, n); };
  const tone = (c: string) => courses.find((x) => x.code === c)?.color ?? TONES[0];
  const [build, setBuild] = useState(false);

  const dateOf = (dow: number) => addDays(ws, dow);
  const dayStats = (dow: number) => {
    const list = onDay(d, dow); const k = ymd(dateOf(dow)); const done = d.done[k] ?? {};
    const plan = list.reduce((a, s) => a + s.mins, 0); const got = list.filter((s) => done[s.id]).reduce((a, s) => a + s.mins, 0);
    return { list, plan, got, all: list.length > 0 && list.every((s) => done[s.id]) };
  };
  const week = DAYS.map((_, i) => dayStats(i));
  const wPlan = week.reduce((a, x) => a + x.plan, 0), wGot = week.reduce((a, x) => a + x.got, 0);
  const streak = useMemo(() => { let n = 0; for (let i = 0; i < 60; i++) { const dt = addDays(new Date(today.getFullYear(), today.getMonth(), today.getDate()), -i); const list = onDay(d, dt.getDay()); if (!list.length) { if (i === 0) continue; else continue; } const done = d.done[ymd(dt)] ?? {}; if (list.every((s) => done[s.id])) n++; else if (i === 0) continue; else break; } return n; }, [d]); // eslint-disable-line react-hooks/exhaustive-deps
  const cur = dayStats(sel); const kSel = ymd(dateOf(sel));
  const tickPartner = (id: string, k: string, on: boolean) => { const s = d.sessions.find((x) => x.id === id); if (s?.pid && s.pk) void supabaseBrowser().rpc("partner_tick", { p_id: s.pid, p_day: k, p_session: s.pk, p_on: on }); };
  const toggle = (id: string) => { const day = { ...(d.done[kSel] ?? {}) }; if (day[id]) { delete day[id]; tickPartner(id, kSel, false); } else { day[id] = true; tickPartner(id, kSel, true); } commit({ ...all, done: { ...all.done, [kSel]: day } }); };
  const allDone = cur.list.length > 0 && cur.list.every((x) => d.done[kSel]?.[x.id]);
  const markDay = () => { const day: Record<string, true> = {}; if (!allDone) for (const x of cur.list) day[x.id] = true; for (const x of cur.list) tickPartner(x.id, kSel, !allDone); commit({ ...all, done: { ...all.done, [kSel]: day } }); };
  const full = () => { if (free && d.sessions.length >= 1) { setLimit("Without a plan your timetable holds one session."); return true; } return false; };
  const saveSession = (raw: Session) => { const s = free ? { ...raw, days: raw.days.slice(0, 1), mins: Math.min(60, raw.mins) } : raw; if (!d.sessions.some((x) => x.id === s.id) && full()) { setEdit(null); return; } const i = d.sessions.findIndex((x) => x.id === s.id); const list = i >= 0 ? all.sessions.map((x) => (x.id === s.id ? s : x)) : free ? [s, ...all.sessions] : [...all.sessions, s]; commit({ ...all, sessions: list }); setEdit(null); if (s.remind != null && perm === "default") ask(); };
  const remove = (id: string) => { commit({ ...all, sessions: all.sessions.filter((x) => x.id !== id) }); setEdit(null); };
  async function ask() { if (typeof Notification === "undefined") return; setPerm(await Notification.requestPermission()); }
  const blank = (): Session => ({ id: uid(), course: courses[0]?.code ?? "", goal: "", days: [sel], start: "18:00", mins: 60, remind: 10 });
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

  return (<div className="max-w-xl mx-auto space-y-4">
    <div className="flex items-center gap-3">
      <h1 className="text-2xl flex-1">Planner &amp; Notes</h1>
      {limit && <FreeLimit text={limit} onClose={() => setLimit("")} />}
      {sendTt && <SendToFriends kind="timetable" title="My timetable" onClose={() => setSendTt(false)} build={() => ({ sessions: d.sessions.map(({ course, goal, days, start, mins, remind }) => ({ course, goal, days, start, mins, remind })) })} />}
      <button type="button" aria-label="Add a study session" title="Add a study session" onClick={() => { if (!full()) setEdit(blank()); }} className="h-11 w-11 rounded-full bg-gold text-ink flex items-center justify-center shadow-[0_3px_0_var(--color-gold-dark)] active:translate-y-0.5"><Icon name="plus" size={22} /></button>
      <Link href="/planner/notes" aria-label="Notes" title="Notes" className="h-11 w-11 rounded-full border-2 border-line bg-paper flex items-center justify-center text-info"><Icon name="notes" size={22} /></Link>
      <div className="relative">
        <button type="button" aria-label="More" title="More" aria-expanded={menu} onClick={() => setMenu((v) => !v)} className="h-11 w-11 rounded-full border-2 border-line bg-paper flex items-center justify-center text-ink"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg></button>
        {menu && <><div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
          <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border-2 border-line bg-paper p-1.5 shadow-xl" role="menu">
            {([
              { l: "Reading partners", i: "friends", c: "text-ok", h: "/planner/partners" },
              { l: "Shared timetables", i: "planner", c: "text-[#7C3AED]", h: "/planner/shared" },
              ...(d.sessions.length > 0 ? [{ l: "Send my timetable", i: "share", c: "text-info", f: () => setSendTt(true) }] : []),
              { l: "Build a whole timetable", i: "planner", c: "text-[#7C3AED]", f: () => (free ? setLimit("Building a whole timetable needs a plan.") : setBuild(true)) },
              ...(perm === "default" ? [{ l: "Turn on reminders", i: "bell", c: "text-ink", f: ask }] : []),
            ] as { l: string; i: string; c: string; h?: string; f?: () => void }[]).map((m) => {
              const inner = (<><span className={`grid size-9 place-items-center rounded-xl bg-snow border-2 border-line ${m.c}`}>{m.i === "bell" ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0" /></svg> : <Icon name={m.i as "notes"} size={20} />}</span><span className="font-black text-sm">{m.l}</span></>);
              const cls = "flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left active:bg-snow";
              return m.h ? <Link key={m.l} href={m.h} role="menuitem" className={cls} onClick={() => setMenu(false)}>{inner}</Link> : <button key={m.l} type="button" role="menuitem" className={cls} onClick={() => { setMenu(false); m.f?.(); }}>{inner}</button>;
            })}
          </div></>}
      </div>
    </div>

    {ready && d.sessions.length === 0 && <div className="rounded-2xl border-2 border-line bg-paper p-4 space-y-3">
      <h2 className="font-black text-lg">Plan your study week</h2>
      <p className="text-sm font-semibold text-muted">Pick a module, tap the hours you want on a weekly grid, and set your reminders in one go. Reminders then run on their own every week.</p>
      <button type="button" className="btn btn-gold w-full" onClick={() => (free ? setLimit("Building a whole timetable needs a plan.") : setBuild(true))}>Build my timetable</button>
      <button type="button" className="btn w-full" onClick={() => { if (!full()) setEdit(blank()); }}>Add a single session instead</button>
    </div>}
    <div className="grid grid-cols-3 gap-2">
      <Stat label="Week done" value={`${pct(wGot, wPlan)}%`} sub={wPlan ? `${hrs(wGot)} of ${hrs(wPlan)}` : "Nothing planned"} />
      <Stat label="Today" value={hrs(dayStats(today.getDay()).got)} sub={`studied of ${hrs(dayStats(today.getDay()).plan)}`} />
      <Stat label="In a row" value={String(streak)} sub={streak === 1 ? "full day" : "full days"} />
    </div>

    <div className="flex gap-1 rounded-full bg-snow border-2 border-line p-1" role="tablist" aria-label="View">{(["week", "day"] as const).map((k) => <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)} className={`flex-1 h-9 rounded-full font-black text-sm ${view === k ? "bg-[#7C3AED] text-white" : "text-muted"}`}>{k === "week" ? "Timetable" : "Day list"}</button>)}</div>
    {view === "week" && <Timetable d={d} week={week} courses={courses} tone={tone} today={today.getDay()} dateOf={dateOf} onOpen={setEdit} onPick={(i) => { setSel(i); setView("day"); }} />}
    {view === "day" && <>
    <div className="flex gap-1.5" role="tablist" aria-label="Days of the week">
      {DAYS.map((n, i) => { const on = i === sel; const st = week[i]; const isToday = i === today.getDay(); return (
        <button key={n} role="tab" aria-selected={on} aria-label={n} onClick={() => setSel(i)} className={`flex-1 rounded-2xl border-2 py-2 flex flex-col items-center gap-0.5 ${on ? "border-[#7C3AED] bg-[#7C3AED] text-white" : "border-line bg-paper"}`}>
          <span className={`text-[11px] font-black uppercase ${on ? "text-white/80" : "text-muted"}`}>{n.slice(0, 3)}</span>
          <span className="text-base font-black leading-none">{dateOf(i).getDate()}</span>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.all ? (on ? "#fff" : "#58a700") : st.list.length ? (on ? "rgba(255,255,255,.6)" : "#c9c9d1") : "transparent", outline: isToday && !on ? "2px solid #ffc800" : undefined, outlineOffset: 2 }} />
        </button>); })}
    </div>

    <section className="space-y-2" aria-label={`${DAYS[sel]} plan`}>
      <div className="flex items-baseline gap-2"><h2 className="font-black text-lg flex-1">{DAYS[sel]}</h2>{cur.plan > 0 && <span className="text-sm font-bold text-muted">{hrs(cur.got)} of {hrs(cur.plan)} done</span>}</div>
      {cur.list.length > 0 && <div className="flex items-center gap-2"><p className="flex-1 text-xs font-semibold text-muted">Tap the circle beside a session when you have finished it. {cur.list.filter((x) => d.done[kSel]?.[x.id]).length} of {cur.list.length} done today.</p><button type="button" onClick={markDay} className="shrink-0 px-3 h-9 rounded-full border-2 border-line bg-paper text-xs font-black">{allDone ? "Clear the day" : "Tick the whole day"}</button></div>}
      {cur.plan > 0 && <div className="h-3 rounded-full bg-snow border-2 border-line overflow-hidden"><div className="h-full bg-ok transition-all" style={{ width: `${pct(cur.got, cur.plan)}%` }} /></div>}
      {ready && d.sessions.length > 0 && cur.list.length === 0 && <div className="rounded-2xl border-2 border-dashed border-line p-6 text-center space-y-3"><p className="font-black">Nothing planned for {DAYS[sel]}</p><button type="button" className="btn btn-gold" onClick={() => { if (!full()) setEdit(blank()); }}>Add a session</button></div>}
      {cur.list.map((s) => { const ok = !!d.done[kSel]?.[s.id]; return (
        <div key={s.id} className="rounded-2xl border-2 border-line bg-paper p-3 flex items-center gap-3">
          <button type="button" role="checkbox" aria-checked={ok} aria-label={ok ? "Mark as not done" : "Mark as done"} onClick={() => toggle(s.id)} className={`h-9 w-9 shrink-0 rounded-full border-2 flex items-center justify-center ${ok ? "bg-ok border-ok text-white" : "border-line bg-paper text-transparent"}`}><Icon name="check" size={18} /></button>
          <button type="button" onClick={() => setEdit(s)} className="flex-1 min-w-0 text-left">
            <span className="flex items-center gap-2"><span className={`inline-grid place-items-center rounded-full border-[3px] px-2.5 min-h-8 text-xs font-black leading-none shrink-0 ${ok ? "opacity-60 line-through" : ""}`} style={{ borderColor: tone(s.course), color: tone(s.course) }}>{s.course}</span>{s.pid && <span className="text-ok" title="Reading with a partner"><Icon name="friends" size={16} /></span>}</span>
            {s.goal && <span className="block text-sm font-semibold text-muted leading-snug mt-0.5">{s.goal}</span>}
            <span className="block text-xs font-bold text-muted mt-0.5">{fmt(s.start)} to {fmt(endOf(s))} · {hrs(s.mins)}{s.remind != null ? " · reminder on" : ""}</span>
          </button>
        </div>); })}
    </section>
    </>}

    <section className="rounded-2xl border-2 border-line bg-paper p-4 space-y-3" aria-label="Weekly progress">
      <h2 className="font-black">How the week is going</h2>
      <div className="grid grid-cols-7 gap-1.5 items-end" style={{ height: 96 }}>
        {week.map((w, i) => { const mx = Math.max(60, ...week.map((x) => x.plan)); return (
          <div key={i} className="flex flex-col items-center justify-end h-full gap-1">
            <div className="w-full flex-1 flex items-end"><div className="w-full rounded-t-lg bg-snow border-2 border-line relative overflow-hidden" style={{ height: `${Math.max(w.plan ? 8 : 0, (w.plan / mx) * 100)}%` }}><div className="absolute inset-x-0 bottom-0 bg-ok" style={{ height: `${pct(w.got, w.plan)}%` }} /></div></div>
            <span className={`text-[10px] font-black ${i === today.getDay() ? "text-ink" : "text-muted"}`}>{DAYS[i][0]}</span>
          </div>); })}
      </div>
      {courses.length > 0 && wPlan > 0 && <ul className="space-y-1.5">{[...new Set(d.sessions.map((s) => s.course))].map((c) => { const mine = week.flatMap((w, i) => w.list.filter((s) => s.course === c).map((s) => ({ s, ok: !!d.done[ymd(dateOf(i))]?.[s.id] }))); const p = mine.reduce((a, x) => a + x.s.mins, 0), g = mine.filter((x) => x.ok).reduce((a, x) => a + x.s.mins, 0); if (!p) return null; return (
        <li key={c} className="flex items-center gap-2 text-sm"><span className="w-24 shrink-0"><span className="inline-block max-w-full truncate rounded-full border-[3px] px-2 text-[11px] font-black leading-5" style={{ borderColor: tone(c), color: tone(c) }}>{c}</span></span><span className="flex-1 h-2.5 rounded-full bg-snow border border-line overflow-hidden"><span className="block h-full" style={{ width: `${pct(g, p)}%`, background: tone(c) }} /></span><span className="w-16 text-right font-bold text-muted">{hrs(g)} / {hrs(p)}</span></li>); })}</ul>}
    </section>

    {build && <TimetableBuilder courses={courses} sessions={d.sessions} onClose={() => setBuild(false)} onSave={(list) => { commit({ ...d, sessions: list }); setBuild(false); if (list.some((x) => x.remind != null) && perm === "default") ask(); }} />}
    {edit && <Editor s={edit} courses={courses} exists={d.sessions.some((x) => x.id === edit.id)} onSave={saveSession} onDelete={remove} onClose={() => setEdit(null)} free={free} onLocked={() => setLimit("Without a plan your timetable holds one subject, on one day, for one hour.")} />}
  </div>);
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (<div className="rounded-2xl border-2 border-line bg-paper p-3 text-center"><div className="text-[11px] font-black uppercase tracking-wide text-muted">{label}</div><div className="text-2xl font-black leading-tight">{value}</div><div className="text-xs font-semibold text-muted">{sub}</div></div>);
}

function Editor({ s, courses, exists, onSave, onDelete, onClose, free, onLocked }: { free: boolean; onLocked: () => void; s: Session; courses: Course[]; exists: boolean; onSave: (s: Session) => void; onDelete: (id: string) => void; onClose: () => void }) {
  const [v, setV] = useState(s);
  const [pick, setPick] = useState(false);
  const ok = v.course && v.days.length > 0 && v.start;
  return (<div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center" onClick={onClose}>
    <div className="bg-paper w-full max-w-md max-h-[92dvh] overflow-auto rounded-t-3xl sm:rounded-3xl p-4 space-y-4" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center"><h2 className="text-lg font-black flex-1">{exists ? "Change this session" : "Add a study session"}</h2><button type="button" aria-label="Close" onClick={onClose} className="h-10 w-10 rounded-full border-2 border-line flex items-center justify-center"><Icon name="close" size={18} /></button></div>
      <div><span className="label">1. Which course?</span>
        <button type="button" onClick={() => setPick(true)} className="w-full rounded-2xl border-2 border-line bg-paper p-3 flex items-center gap-3 text-left">{/* eslint-disable-next-line @next/next/no-img-element */}<span className="h-16 w-16 rounded-2xl shrink-0 overflow-hidden bg-snow grid place-items-center"><img src={courses.find((c) => c.code === v.course)?.cover} alt="" className="h-full w-full object-cover" style={{ transform: "scale(1.7)" }} /></span><span className="flex-1 min-w-0"><span className="block font-black">{v.course || "Choose a course"}</span><span className="block text-xs font-semibold text-muted truncate">{courses.find((c) => c.code === v.course)?.title}</span></span><span className="text-muted font-black">Change</span></button></div>
      <div><label className="label" htmlFor="pg">2. What will you study? (optional)</label>
        <input id="pg" className="input" maxLength={80} placeholder="For example: finish the brachial plexus slides" value={v.goal} onChange={(e) => setV({ ...v, goal: e.target.value })} /></div>
      <div><span className="label">3. {free ? "Which day?" : "Which days? (tap one or more)"}</span>
        <div className="flex gap-1.5">{DAYS.map((n, i) => { const on = v.days.includes(i); return <button key={n} type="button" aria-label={n} aria-pressed={on} onClick={() => { if (free && !on && v.days.length) { onLocked(); return; } setV({ ...v, days: on ? v.days.filter((x) => x !== i) : [...v.days, i].sort() }); }} className={`flex-1 h-11 rounded-full border-2 font-black text-sm ${on ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-line bg-paper text-muted"}`}>{n[0]}</button>; })}</div></div>
      <div className="grid grid-cols-1 gap-3">
        <div><label className="label" htmlFor="pt">4. Start time</label><input id="pt" type="time" className="input w-full max-w-full min-w-0 appearance-none" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} /></div>
      </div>
      <div><span className="label">5. How long?</span>
        <div className="flex flex-wrap gap-1.5">{LEN.map((m) => <button key={m} type="button" aria-pressed={v.mins === m} onClick={() => { if (free && m > 60) { onLocked(); return; } setV({ ...v, mins: m }); }} className={`px-3.5 h-10 rounded-full border-2 font-black text-sm ${v.mins === m ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-line bg-paper"}`}>{hrs(m)}{free && m > 60 && <Padlock s={14} />}</button>)}</div></div>
      <div><span className="label">6. Remind me</span>
        <div className="flex flex-wrap gap-1.5">{REM.map(([m, l]) => <button key={l} type="button" aria-pressed={v.remind === m} onClick={() => setV({ ...v, remind: m })} className={`px-3.5 h-10 rounded-full border-2 font-black text-sm ${v.remind === m ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-line bg-paper"}`}>{l}</button>)}</div></div>
      <p className="text-xs font-semibold text-muted -mt-2">Reminders appear while the app is open on this phone.</p>
      <div className="flex gap-2">
        {exists && <button type="button" aria-label="Delete session" title="Delete session" onClick={() => onDelete(v.id)} className="h-12 w-12 shrink-0 rounded-2xl border-2 border-line text-bad flex items-center justify-center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg></button>}
        <button type="button" className="btn btn-gold flex-1" disabled={!ok} onClick={() => onSave(v)}>Save</button>
      </div>
    </div>
    {pick && <div className="fixed inset-0 z-[70] bg-black/50 flex items-end justify-center" onClick={(e) => { e.stopPropagation(); setPick(false); }}>
      <div className="bg-paper w-full max-w-md max-h-[80dvh] overflow-auto rounded-t-3xl p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center"><h2 className="text-lg font-black flex-1">Choose a course</h2><button type="button" aria-label="Close" onClick={() => setPick(false)} className="h-10 w-10 rounded-full border-2 border-line flex items-center justify-center"><Icon name="close" size={18} /></button></div>
        <div className="grid grid-cols-2 gap-2.5">{courses.map((c) => { const on = v.course === c.code; return <button key={c.code} type="button" onClick={() => { setV({ ...v, course: c.code }); setPick(false); }} className={`tb-card !w-auto ${on ? "on" : ""}`} style={{ "--c": c.color } as React.CSSProperties}>{/* eslint-disable-next-line @next/next/no-img-element */}<span className="tb-pic"><img src={c.cover} alt="" loading="lazy" /><span className="tb-tick" aria-hidden>{on ? "✓" : ""}</span></span><span className="tb-code">{c.code}</span><span className="tb-title">{c.title}</span></button>; })}</div>
      </div>
    </div>}
  </div>);
}

function Timetable({ d, week, courses, tone, today, dateOf, onOpen, onPick }: { d: PlannerData; week: { list: Session[]; plan: number; got: number }[]; courses: Course[]; tone: (c: string) => string; today: number; dateOf: (i: number) => Date; onOpen: (s: Session) => void; onPick: (i: number) => void }) {
  const all = d.sessions;
  const lo = Math.min(6, ...all.map((s) => Math.floor(toMin(s.start) / 60))), hi = Math.max(21, ...all.map((s) => Math.ceil((toMin(s.start) + s.mins) / 60)));
  const H = 48, hours = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  void courses;
  return (<div className="rounded-2xl border-2 border-line bg-paper overflow-hidden">
    <div className="flex border-b-2 border-line bg-snow"><div className="w-10 shrink-0" />{DAYS.map((n, i) => <button key={n} type="button" onClick={() => onPick(i)} aria-label={`Open ${n}`} className={`flex-1 py-1.5 text-center ${i === today ? "text-[#7C3AED]" : "text-muted"}`}><span className="block text-[10px] font-black uppercase">{n.slice(0, 3)}</span><span className="block text-sm font-black text-ink">{dateOf(i).getDate()}</span></button>)}</div>
    <div className="relative flex" style={{ height: hours.length * H }}>
      <div className="w-10 shrink-0 relative">{hours.map((h, i) => <span key={h} className="absolute right-1 text-[10px] font-bold text-muted" style={{ top: i * H - 6 }}>{i === 0 ? "" : `${((h + 11) % 12) + 1}${h < 12 ? "a" : "p"}`}</span>)}</div>
      {DAYS.map((n, di) => {
        const list = week[di].list; const place: { s: Session; l: number; n: number }[] = []; { let cl: { s: Session; l: number; n: number }[] = []; let lanes: number[] = []; let cend = -1; const flush = () => { cl.forEach((x) => { x.n = Math.max(1, lanes.length); place.push(x); }); cl = []; lanes = []; }; for (const s of list) { const a = toMin(s.start), b = a + s.mins; if (cl.length && a >= cend) { flush(); cend = -1; } let l = lanes.findIndex((end) => end <= a); if (l < 0) { l = lanes.length; lanes.push(b); } else lanes[l] = b; cl.push({ s, l, n: 1 }); cend = Math.max(cend, b); } flush(); }
        return (<div key={n} className={`flex-1 relative border-l border-line ${di === today ? "bg-[#7C3AED]/5" : ""}`}>
          {hours.map((h, i) => <div key={h} className="absolute inset-x-0 border-t border-line/70" style={{ top: i * H }} />)}
          {place.map(({ s, l, n: n2 }) => { const top = ((toMin(s.start) - lo * 60) / 60) * H, ht = Math.max(26, (s.mins / 60) * H - 2); return (
            <button key={s.id} type="button" onClick={() => onOpen(s)} aria-label={`${s.course} ${fmt(s.start)} to ${fmt(endOf(s))}`} className="absolute rounded-lg text-white text-[10px] font-black leading-tight p-1 overflow-hidden text-left" style={{ top, height: ht, left: `${(l / n2) * 100}%`, width: `calc(${100 / n2}% - 2px)`, background: tone(s.course) }}>{s.course.replace(/\s/g, "")}</button>); })}
        </div>);
      })}
    </div>
  </div>);
}
