"use client";
import { useMemo, useState } from "react";
import { Icon } from "@/components/Icons";
import { DAYS, toMin, type Session } from "@/lib/planner";

export type PCourse = { code: string; title: string; slug: string; cover: string; color: string };
const FROM = 6, TO = 22; // rows from 6 AM to 10 PM
const HOURS = Array.from({ length: TO - FROM }, (_, i) => FROM + i);
const REM: [number | null, string][] = [[null, "None"], [0, "At start"], [10, "10 min"], [30, "30 min"], [60, "1 hour"]];
const lab = (h: number) => `${((h + 11) % 12) + 1}${h < 12 ? "a" : "p"}`;
const hhmm = (h: number) => `${String(h).padStart(2, "0")}:00`;
const rid = () => Math.random().toString(36).slice(2, 10);
const aligned = (s: Session) => s.start.endsWith(":00") && s.mins % 60 === 0 && toMin(s.start) >= FROM * 60 && toMin(s.start) + s.mins <= TO * 60;

/** Paint a whole week: pick a module, tap the hours you want to study it. Contiguous hours become one reminder-ready session. */
export function TimetableBuilder({ courses, sessions, onSave, onClose }: { courses: PCourse[]; sessions: Session[]; onSave: (s: Session[]) => void; onClose: () => void }) {
  const byCode = useMemo(() => new Map(courses.map((c) => [c.code, c])), [courses]);
  const keep = useMemo(() => sessions.filter((s) => !aligned(s) || !byCode.has(s.course)), [sessions, byCode]);
  const [cells, setCells] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const s of sessions) { if (!aligned(s) || !byCode.has(s.course)) continue; const h0 = toMin(s.start) / 60; for (const d of s.days) for (let h = h0; h < h0 + s.mins / 60; h++) m[`${d}-${h}`] = s.course; }
    return m;
  });
  const [brush, setBrush] = useState(courses[0]?.code ?? "");
  const [remind, setRemind] = useState<number | null>(() => sessions.find((s) => aligned(s))?.remind ?? 10);
  const tap = (d: number, h: number) => setCells((c) => { const k = `${d}-${h}`; const x = { ...c }; if (x[k] === brush) delete x[k]; else x[k] = brush; return x; });
  const total = Object.keys(cells).length;
  const used = new Set(Object.values(cells));

  const build = (): Session[] => {
    const out: Session[] = [];
    for (let d = 0; d < 7; d++) {
      let h = FROM;
      while (h < TO) {
        const c = cells[`${d}-${h}`]; if (!c) { h++; continue; }
        let e = h; while (e < TO && cells[`${d}-${e}`] === c) e++;
        const old = sessions.find((s) => aligned(s) && s.course === c && s.start === hhmm(h) && s.mins === (e - h) * 60 && s.days.includes(d));
        out.push({ id: rid(), course: c, goal: old?.goal ?? "", days: [d], start: hhmm(h), mins: (e - h) * 60, remind });
        h = e;
      }
    }
    return [...keep, ...out];
  };

  return (<div className="fixed inset-0 z-[60] flex flex-col bg-paper" role="dialog" aria-label="Build your timetable">
    <header className="shrink-0 border-b-2 border-line" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 6px)" }}>
      <div className="max-w-xl mx-auto flex items-center gap-3 px-4 h-14">
        <button type="button" aria-label="Close" onClick={onClose} className="grid place-items-center size-10 -ml-2 rounded-full text-muted"><Icon name="close" size={24} /></button>
        <h2 className="flex-1 text-lg font-black">Build your timetable</h2>
        {total > 0 && <button type="button" aria-label="Clear the timetable" onClick={() => setCells({})} className="text-sm font-black text-muted px-2">Clear</button>}
      </div>
    </header>
    <div className="flex-1 overflow-y-auto"><div className="max-w-xl mx-auto px-4 py-4 space-y-5">
      <section aria-label="Choose a module">
        <h3 className="tb-h">1. Pick a module, then tap its hours</h3>
        <div className="tb-strip" role="radiogroup" aria-label="Module">{courses.map((c) => { const on = brush === c.code; return (
          <button key={c.code} type="button" role="radio" aria-checked={on} onClick={() => setBrush(c.code)} className={`tb-card ${on ? "on" : ""}`} style={{ "--c": c.color } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="tb-pic"><img src={c.cover} alt="" loading="lazy" /><span className="tb-tick" aria-hidden>{on ? "✓" : ""}</span></span>
            <span className="tb-code">{c.code}</span><span className="tb-title">{c.title}</span>
          </button>); })}</div>
      </section>

      <section aria-label="Weekly grid">
        <h3 className="tb-h">2. Tap the hours you will study</h3>
        <div className="tb-grid">
          <div className="tb-corner" />
          {DAYS.map((n) => <div key={n} className="tb-day">{n.slice(0, 3)}</div>)}
          {HOURS.map((h) => (<div key={h} className="contents">
            <div className="tb-hr">{lab(h)}</div>
            {DAYS.map((n, d) => { const c = cells[`${d}-${h}`]; const col = c ? byCode.get(c)?.color : undefined; return (
              <button key={n} type="button" aria-label={`${n} ${lab(h)}${c ? `, ${c}` : ""}`} aria-pressed={!!c} onClick={() => tap(d, h)} className={`tb-cell ${c ? "on" : ""}`} style={col ? { background: col } : undefined}>{c ? c.replace(/\s/g, "") : ""}</button>); })}
          </div>))}
        </div>
      </section>

      <section aria-label="Reminders">
        <h3 className="tb-h">3. Remind me</h3>
        <div className="bz-chips" role="radiogroup" aria-label="Reminder">{REM.map(([m, l]) => <button key={l} type="button" role="radio" aria-checked={remind === m} className={remind === m ? "on" : ""} onClick={() => setRemind(m)}>{l}</button>)}</div>
        <p className="bz-hint mt-2">Reminders appear while the app is open on this phone, at the start of every block you plan.</p>
      </section>
    </div></div>
    <div className="shrink-0 border-t-2 border-line bg-paper"><div className="max-w-xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex items-center gap-3">
      <p className="flex-1 text-sm font-bold text-muted">{total ? `${total} hour${total > 1 ? "s" : ""} a week, ${used.size} module${used.size > 1 ? "s" : ""}` : "Nothing planned yet"}</p>
      <button type="button" className="btn btn-gold !min-h-12" onClick={() => onSave(build())}><Icon name="check" size={22} />Save timetable</button>
    </div></div>
  </div>);
}
