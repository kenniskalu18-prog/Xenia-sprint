"use client";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icons";
import { DAYS, type PlannerData, type Session, addDays, empty, endOf, fmt, hrs, load, onDay, save, weekStart, ymd } from "@/lib/planner";

type Course = { code: string; title: string };
const LEN = [30, 60, 90, 120, 180, 240];
const REM: [number | null, string][] = [[null, "No reminder"], [0, "At start time"], [10, "10 minutes before"], [30, "30 minutes before"], [60, "1 hour before"]];
const TONES = ["#7C3AED", "#0EA5E9", "#F59E0B", "#10B981", "#EF4444", "#EC4899"];
const uid = () => Math.random().toString(36).slice(2, 10);

export function Planner({ userId, courses }: { userId: string; courses: Course[] }) {
  const [d, setD] = useState<PlannerData>(empty);
  const [ready, setReady] = useState(false);
  const today = new Date(); const ws = useMemo(() => weekStart(), []);
  const [sel, setSel] = useState(today.getDay());
  const [edit, setEdit] = useState<Session | null>(null);
  const [perm, setPerm] = useState<string>("granted");
  useEffect(() => { setD(load(userId)); setReady(true); if (typeof Notification !== "undefined") setPerm(Notification.permission); else setPerm("unsupported"); }, [userId]);
  const commit = (n: PlannerData) => { setD(n); save(userId, n); };
  const tone = (c: string) => TONES[Math.max(0, courses.findIndex((x) => x.code === c)) % TONES.length];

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
  const toggle = (id: string) => { const day = { ...(d.done[kSel] ?? {}) }; if (day[id]) delete day[id]; else day[id] = true; commit({ ...d, done: { ...d.done, [kSel]: day } }); };
  const saveSession = (s: Session) => { const i = d.sessions.findIndex((x) => x.id === s.id); const list = i >= 0 ? d.sessions.map((x) => (x.id === s.id ? s : x)) : [...d.sessions, s]; commit({ ...d, sessions: list }); setEdit(null); if (s.remind != null && perm === "default") ask(); };
  const remove = (id: string) => { commit({ ...d, sessions: d.sessions.filter((x) => x.id !== id) }); setEdit(null); };
  async function ask() { if (typeof Notification === "undefined") return; setPerm(await Notification.requestPermission()); }
  const blank = (): Session => ({ id: uid(), course: courses[0]?.code ?? "", goal: "", days: [sel], start: "18:00", mins: 60, remind: 10 });
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

  return (<div className="max-w-xl mx-auto space-y-4">
    <div className="flex items-center gap-3">
      <h1 className="text-2xl flex-1">Planner</h1>
      {perm === "default" && <button type="button" aria-label="Turn on reminders" title="Turn on reminders" onClick={ask} className="h-11 w-11 rounded-full border-2 border-line bg-white flex items-center justify-center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0" /></svg></button>}
      <button type="button" aria-label="Add a study session" title="Add a study session" onClick={() => setEdit(blank())} className="h-11 w-11 rounded-full bg-gold text-ink flex items-center justify-center shadow-[0_3px_0_var(--color-gold-dark)] active:translate-y-0.5"><Icon name="plus" size={22} /></button>
    </div>

    {ready && d.sessions.length === 0 && <div className="rounded-2xl border-2 border-line bg-white p-4 space-y-3">
      <h2 className="font-black text-lg">Plan your study week</h2>
      <ol className="text-sm font-semibold text-muted space-y-1.5 list-decimal pl-5"><li>Tap the gold plus button.</li><li>Choose a course, the days, the time and how long.</li><li>Tick each session when you finish it. Your progress shows below.</li></ol>
      <button type="button" className="btn btn-gold w-full" onClick={() => setEdit(blank())}>Add my first session</button>
    </div>}
    <div className="grid grid-cols-3 gap-2">
      <Stat label="Week done" value={`${pct(wGot, wPlan)}%`} sub={wPlan ? `${hrs(wGot)} of ${hrs(wPlan)}` : "Nothing planned"} />
      <Stat label="Today" value={hrs(dayStats(today.getDay()).got)} sub={`studied of ${hrs(dayStats(today.getDay()).plan)}`} />
      <Stat label="In a row" value={String(streak)} sub={streak === 1 ? "full day" : "full days"} />
    </div>

    <p className="text-sm font-semibold text-muted -mb-2">Pick a day to see what you planned for it.</p>
    <div className="flex gap-1.5" role="tablist" aria-label="Days of the week">
      {DAYS.map((n, i) => { const on = i === sel; const st = week[i]; const isToday = i === today.getDay(); return (
        <button key={n} role="tab" aria-selected={on} aria-label={n} onClick={() => setSel(i)} className={`flex-1 rounded-2xl border-2 py-2 flex flex-col items-center gap-0.5 ${on ? "border-[#7C3AED] bg-[#7C3AED] text-white" : "border-line bg-white"}`}>
          <span className={`text-[11px] font-black uppercase ${on ? "text-white/80" : "text-muted"}`}>{n.slice(0, 3)}</span>
          <span className="text-base font-black leading-none">{dateOf(i).getDate()}</span>
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.all ? (on ? "#fff" : "#58a700") : st.list.length ? (on ? "rgba(255,255,255,.6)" : "#c9c9d1") : "transparent", outline: isToday && !on ? "2px solid #ffc800" : undefined, outlineOffset: 2 }} />
        </button>); })}
    </div>

    <section className="space-y-2" aria-label={`${DAYS[sel]} plan`}>
      <div className="flex items-baseline gap-2"><h2 className="font-black text-lg flex-1">{DAYS[sel]}</h2>{cur.plan > 0 && <span className="text-sm font-bold text-muted">{hrs(cur.got)} of {hrs(cur.plan)} done</span>}</div>
      {cur.plan > 0 && <div className="h-3 rounded-full bg-snow border-2 border-line overflow-hidden"><div className="h-full bg-ok transition-all" style={{ width: `${pct(cur.got, cur.plan)}%` }} /></div>}
      {ready && d.sessions.length > 0 && cur.list.length === 0 && <div className="rounded-2xl border-2 border-dashed border-line p-6 text-center space-y-3"><p className="font-black">Nothing planned for {DAYS[sel]}</p><button type="button" className="btn btn-gold" onClick={() => setEdit(blank())}>Add a session</button></div>}
      {cur.list.map((s) => { const ok = !!d.done[kSel]?.[s.id]; return (
        <div key={s.id} className="rounded-2xl border-2 border-line bg-white p-3 flex items-center gap-3">
          <button type="button" role="checkbox" aria-checked={ok} aria-label={ok ? "Mark as not done" : "Mark as done"} onClick={() => toggle(s.id)} className={`h-9 w-9 shrink-0 rounded-full border-2 flex items-center justify-center ${ok ? "bg-ok border-ok text-white" : "border-line bg-white text-transparent"}`}><Icon name="check" size={18} /></button>
          <button type="button" onClick={() => setEdit(s)} className="flex-1 min-w-0 text-left">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: tone(s.course) }} /><span className={`font-black leading-tight ${ok ? "line-through text-muted" : ""}`}>{s.course}</span></span>
            {s.goal && <span className="block text-sm font-semibold text-muted leading-snug mt-0.5">{s.goal}</span>}
            <span className="block text-xs font-bold text-muted mt-0.5">{fmt(s.start)} to {fmt(endOf(s))} · {hrs(s.mins)}{s.remind != null ? " · reminder on" : ""}</span>
          </button>
        </div>); })}
    </section>

    <section className="rounded-2xl border-2 border-line bg-white p-4 space-y-3" aria-label="Weekly progress">
      <h2 className="font-black">How the week is going</h2>
      <div className="grid grid-cols-7 gap-1.5 items-end" style={{ height: 96 }}>
        {week.map((w, i) => { const mx = Math.max(60, ...week.map((x) => x.plan)); return (
          <div key={i} className="flex flex-col items-center justify-end h-full gap-1">
            <div className="w-full flex-1 flex items-end"><div className="w-full rounded-t-lg bg-snow border-2 border-line relative overflow-hidden" style={{ height: `${Math.max(w.plan ? 8 : 0, (w.plan / mx) * 100)}%` }}><div className="absolute inset-x-0 bottom-0 bg-ok" style={{ height: `${pct(w.got, w.plan)}%` }} /></div></div>
            <span className={`text-[10px] font-black ${i === today.getDay() ? "text-ink" : "text-muted"}`}>{DAYS[i][0]}</span>
          </div>); })}
      </div>
      {courses.length > 0 && wPlan > 0 && <ul className="space-y-1.5">{[...new Set(d.sessions.map((s) => s.course))].map((c) => { const mine = week.flatMap((w, i) => w.list.filter((s) => s.course === c).map((s) => ({ s, ok: !!d.done[ymd(dateOf(i))]?.[s.id] }))); const p = mine.reduce((a, x) => a + x.s.mins, 0), g = mine.filter((x) => x.ok).reduce((a, x) => a + x.s.mins, 0); if (!p) return null; return (
        <li key={c} className="flex items-center gap-2 text-sm"><span className="w-24 shrink-0 font-black truncate">{c}</span><span className="flex-1 h-2.5 rounded-full bg-snow border border-line overflow-hidden"><span className="block h-full" style={{ width: `${pct(g, p)}%`, background: tone(c) }} /></span><span className="w-16 text-right font-bold text-muted">{hrs(g)} / {hrs(p)}</span></li>); })}</ul>}
    </section>

    {edit && <Editor s={edit} courses={courses} exists={d.sessions.some((x) => x.id === edit.id)} onSave={saveSession} onDelete={remove} onClose={() => setEdit(null)} />}
  </div>);
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (<div className="rounded-2xl border-2 border-line bg-white p-3 text-center"><div className="text-[11px] font-black uppercase tracking-wide text-muted">{label}</div><div className="text-2xl font-black leading-tight">{value}</div><div className="text-xs font-semibold text-muted">{sub}</div></div>);
}

function Editor({ s, courses, exists, onSave, onDelete, onClose }: { s: Session; courses: Course[]; exists: boolean; onSave: (s: Session) => void; onDelete: (id: string) => void; onClose: () => void }) {
  const [v, setV] = useState(s);
  const ok = v.course && v.days.length > 0 && v.start;
  return (<div className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center" onClick={onClose}>
    <div className="bg-white w-full max-w-md max-h-[92dvh] overflow-auto rounded-t-3xl sm:rounded-3xl p-4 space-y-4" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center"><h2 className="text-lg font-black flex-1">{exists ? "Change this session" : "Add a study session"}</h2><button type="button" aria-label="Close" onClick={onClose} className="h-10 w-10 rounded-full border-2 border-line flex items-center justify-center"><Icon name="close" size={18} /></button></div>
      <div><label className="label" htmlFor="pc">1. Which course?</label>
        <select id="pc" className="input" value={v.course} onChange={(e) => setV({ ...v, course: e.target.value })}>{courses.map((c) => <option key={c.code} value={c.code}>{c.code} · {c.title}</option>)}</select></div>
      <div><label className="label" htmlFor="pg">2. What will you study? (optional)</label>
        <input id="pg" className="input" maxLength={80} placeholder="For example: finish the brachial plexus slides" value={v.goal} onChange={(e) => setV({ ...v, goal: e.target.value })} /></div>
      <div><span className="label">3. Which days? (tap one or more)</span>
        <div className="flex gap-1.5">{DAYS.map((n, i) => { const on = v.days.includes(i); return <button key={n} type="button" aria-label={n} aria-pressed={on} onClick={() => setV({ ...v, days: on ? v.days.filter((x) => x !== i) : [...v.days, i].sort() })} className={`flex-1 h-11 rounded-full border-2 font-black text-sm ${on ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-line bg-white text-muted"}`}>{n[0]}</button>; })}</div></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="pt">4. Start time</label><input id="pt" type="time" className="input" value={v.start} onChange={(e) => setV({ ...v, start: e.target.value })} /></div>
        <div><label className="label" htmlFor="pr">6. Remind me</label>
          <select id="pr" className="input" value={v.remind ?? ""} onChange={(e) => setV({ ...v, remind: e.target.value === "" ? null : Number(e.target.value) })}>{REM.map(([m, l]) => <option key={l} value={m ?? ""}>{l}</option>)}</select></div>
      </div>
      <div><span className="label">5. How long?</span>
        <div className="flex flex-wrap gap-1.5">{LEN.map((m) => <button key={m} type="button" aria-pressed={v.mins === m} onClick={() => setV({ ...v, mins: m })} className={`px-3.5 h-10 rounded-full border-2 font-black text-sm ${v.mins === m ? "bg-[#7C3AED] border-[#7C3AED] text-white" : "border-line bg-white"}`}>{hrs(m)}</button>)}</div></div>
      <p className="text-xs font-semibold text-muted -mt-2">Reminders appear while the app is open on this phone.</p>
      <div className="flex gap-2">
        {exists && <button type="button" aria-label="Delete session" title="Delete session" onClick={() => onDelete(v.id)} className="h-12 w-12 shrink-0 rounded-2xl border-2 border-line text-bad flex items-center justify-center"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg></button>}
        <button type="button" className="btn btn-gold flex-1" disabled={!ok} onClick={() => onSave(v)}>Save</button>
      </div>
    </div>
  </div>);
}
