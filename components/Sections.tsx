"use client";
import { useEffect, useMemo, useState } from "react";
import { Md } from "@/components/ui";
import { Model3D } from "@/components/Model3D";
import { sfx } from "@/lib/sfx";
import { sectionCheckAction, setSectionDoneAction, saveChecksAction, type Checked } from "@/app/(app)/actions";

export type SecQ = { id: string; stem: string; image?: string | null; kind?: string; options: { id: string; text: string }[] };
export type Sec = { id: string; position: number; title: string; body: string; source: "slides" | "textbook" | "both"; textbook_ref: string; videos: { id: string; title: string; channel?: string }[]; slides?: { id: string; title: string; note?: string; kind?: "slides" | "textbook" }[]; summary: string; checks: string[]; models?: { key: string; focus?: string[]; caption?: string }[]; status?: string; questions: SecQ[] };

export const SEC_COLORS = ["#1CB0F6", "#CE82FF", "#FF9600", "#FF4B4B", "#00B894", "#FF6FB5", "#4C6EF5", "#8E5BD9", "#F2B100", "#0FA3A3"];
const SRC = { slides: "From class slides", textbook: "From the textbook", both: "Slides and textbook" } as const;

function Video({ v }: { v: Sec["videos"][number] }) {
  const [on, setOn] = useState(false);
  return (<div className="space-y-1.5">
    <div className="sec-vid">{on
      ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0&autoplay=1`} title={v.title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      : <button type="button" className="play" onClick={() => setOn(true)} aria-label={`Play video: ${v.title}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" style={{ position: "absolute", inset: 0 }} /><span style={{ position: "relative" }}>▶</span></button>}</div>
    <div className="text-sm font-bold leading-snug">{v.title}{v.channel ? <span className="text-muted font-semibold"> · {v.channel}</span> : null}
      {" "}<a className="text-info font-black" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">Open on YouTube</a></div>
  </div>);
}

function SlideLink({ x }: { x: NonNullable<Sec["slides"]>[number] }) {
  const book = x.kind === "textbook";
  return (<a className="slide-card" href={`https://drive.google.com/file/d/${x.id}/view`} target="_blank" rel="noopener noreferrer">
    <span className={`slide-thumb ${book ? "book" : ""}`} aria-hidden><span className="slide-ico">{book ? "BOOK" : "SLIDES"}</span><span className="slide-lines"><i /><i /><i /></span></span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-black leading-snug">{x.title}</span>
      {x.note && <span className="block text-xs font-semibold text-muted leading-snug">{x.note}</span>}
      <span className="block text-sm font-black text-info mt-0.5">Click to study more →</span></span></a>);
}

export function Practice({ qs, count = 10 }: { qs: SecQ[]; count?: number }) {
  const set = useMemo(() => [...qs].sort(() => Math.random() - 0.5).slice(0, count), [qs, count]);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [fb, setFb] = useState<Checked | null>(null);
  const [good, setGood] = useState(0);
  const [busy, setBusy] = useState(false);
  const [again, setAgain] = useState(0);
  const q = set[i];
  if (!q) return (<div className="rounded-2xl bg-ok-soft border-2 border-ok p-4 text-center space-y-2">
    <div className="text-xl font-black text-ok-dark">{good} of {set.length} correct</div>
    <p className="text-sm font-bold text-ok-dark">Practice questions on this section do not cost hearts or change your XP.</p>
    <button className="btn" onClick={() => { setI(0); setGood(0); setChosen(null); setFb(null); setAgain((a) => a + 1); }}>Try again</button></div>);
  const check = async () => {
    if (!chosen || busy) return; setBusy(true);
    const r = await sectionCheckAction(q.id, chosen); setBusy(false);
    if (!r) { setI(i + 1); setChosen(null); return; }
    setFb(r); if (r.correct) { setGood((g) => g + 1); sfx.correct(); } else sfx.wrong();
  };
  return (<div className="space-y-3" key={again}>
    <div className="text-xs font-black uppercase tracking-widest text-muted flex items-center gap-2">Practice {i + 1} of {set.length}{q.kind === "clinical" && <span className="sec-chip !bg-bad-soft !text-bad-dark">Clinical</span>}</div>
    <div className="font-black text-lg leading-snug">{q.stem}</div>
    {q.image && <figure className="qfig"><img src={`/media/${q.image}`} alt="Diagram for this question." loading="lazy" /></figure>}
    <div className="space-y-2">{q.options.map((o, k) => { const on = chosen === o.id; const right = fb && fb.correct_option_id === o.id; const wrong = fb && on && !fb.correct; return (
      <label key={o.id} className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 p-3 font-bold ${fb ? "cursor-default" : "cursor-pointer"} ${right ? "opt-ok" : wrong ? "opt-bad" : on ? "border-info bg-info-soft text-info-dark" : "border-line"}`}>
        <input type="radio" className="sr-only" name={`sp-${q.id}`} checked={on} disabled={!!fb} onChange={() => setChosen(o.id)} />
        <span className="grid place-items-center size-6 rounded-md border-2 text-xs font-black border-line text-muted">{String.fromCharCode(65 + k)}</span><span className="flex-1">{o.text}</span></label>); })}</div>
    {fb && <div className={`rounded-2xl p-3 text-sm font-bold ${fb.correct ? "fb-ok" : "fb-bad"}`}><b>{fb.correct ? "Correct!" : "Not quite."}</b> {fb.explanation}</div>}
    {fb ? <button className="btn btn-theme w-full" onClick={() => { setI(i + 1); setChosen(null); setFb(null); }}>{i + 1 < set.length ? "Next" : "See result"}</button>
      : <button className="btn btn-theme w-full" disabled={!chosen || busy} onClick={check}>{busy ? "Checking…" : "Check"}</button>}
  </div>);
}

/** Notes as drop-down sections with ticks, videos, optional practice, then summary and self-check. */
export function Sections({ lessonId, sections, done: doneIds, ticks: savedTicks = {} }: { lessonId: string; sections: Sec[]; done: string[]; ticks?: Record<string, boolean> }) {
  const [open, setOpen] = useState<string | null>(sections[0]?.id ?? null);
  const [done, setDone] = useState<Set<string>>(new Set(doneIds));
  const [practice, setPractice] = useState<string | null>(null);
  const [ticks, setTicks] = useState<Record<string, boolean>>(savedTicks);
  const openSec = (id: string) => {
    const next = open === id ? null : id; setOpen(next);
    if (next) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`sec-${next}`)?.scrollIntoView({ block: "start", behavior: "smooth" })));
  };
  const toggle = async (id: string) => {
    const now = !done.has(id); const n = new Set(done); if (now) n.add(id); else n.delete(id); setDone(n); if (now) sfx.tap();
    const r = await setSectionDoneAction(id, now); if (r.error) { const b = new Set(n); if (now) b.delete(id); else b.add(id); setDone(b); }
  };
  const tick = (k: string) => { const n = { ...ticks, [k]: !ticks[k] }; setTicks(n); saveChecksAction(lessonId, n); };
  return (<div className="space-y-3">
    <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-muted"><span>{done.size} of {sections.length} sections done</span><span>Reading is optional</span></div>
    {sections.map((s, n) => { const isOpen = open === s.id; const d = done.has(s.id); return (
      <section key={s.id} id={`sec-${s.id}`} className="sec" style={{ scrollMarginTop: 80 }}>
        <button type="button" className="sec-h" aria-expanded={isOpen} onClick={() => openSec(s.id)}>
          <span className={`sec-n ${d ? "done" : ""}`} style={d ? undefined : { background: SEC_COLORS[n % SEC_COLORS.length], borderColor: SEC_COLORS[n % SEC_COLORS.length], color: "#fff" }}>{d ? "✓" : n + 1}</span>
          <span className="flex-1 min-w-0"><span className="block text-lg leading-tight">{s.title}</span>
            <span className="sec-chip">{SRC[s.source]}</span>{s.status && s.status !== "published" && <span className="sec-chip ml-1 !bg-gold-soft !text-gold-deep">Draft preview</span>}</span>
          <span className="text-muted font-black" aria-hidden>{isOpen ? "▲" : "▼"}</span></button>
        {isOpen && <div className="px-4 pb-4 space-y-4">
          <Md text={s.body} />
          {(s.models ?? []).map((mm, k) => <Model3D key={k} modelKey={mm.key} focus={mm.focus} caption={mm.caption} />)}
          {s.source !== "slides" && s.textbook_ref && <p className="text-xs font-bold text-muted border-l-4 border-ok pl-3">Textbook reference: {s.textbook_ref}</p>}
          {s.videos.length > 0 && <div className="space-y-3"><div className="font-black text-lg">Watch to understand it better</div>{s.videos.map((v) => <Video key={v.id} v={v} />)}</div>}
          {(s.slides ?? []).length > 0 && <div className="space-y-2"><div className="font-black text-lg">Study the slides and textbook</div>{(s.slides ?? []).map((x) => <SlideLink key={x.id} x={x} />)}</div>}
          <div className="flex flex-col gap-2 pt-1">
            <button type="button" className={`btn w-full ${d ? "btn-ok" : ""}`} aria-pressed={d} onClick={() => toggle(s.id)}>{d ? "Section finished ✓" : "I finished this section"}</button>
            {s.questions.length > 0 && (practice === s.id
              ? <div className="rounded-2xl border-2 border-line p-3"><Practice qs={s.questions} /></div>
              : <button type="button" className="btn btn-theme w-full" onClick={() => setPractice(s.id)}>Practice this section ({Math.min(10, s.questions.length)} questions, optional)</button>)}
          </div></div>}
      </section>); })}
    <section className="sec p-4 space-y-4">
      <h2 className="text-xl">Summary notes</h2>
      {sections.map((s) => s.summary && <div key={s.id}><div className="font-black text-sm uppercase tracking-widest text-muted mb-1">{s.title}</div><Md text={s.summary} /></div>)}
      <h2 className="text-xl pt-2">Check yourself</h2>
      <div className="space-y-2">{sections.map((s) => s.checks.map((c, k) => { const key = `${s.id}:${k}`; return (
        <label key={key} className="flex items-start gap-3 font-bold cursor-pointer"><input type="checkbox" className="mt-1 size-5 accent-[var(--t,#58A700)]" checked={!!ticks[key]} onChange={() => tick(key)} /><span>{c}</span></label>); }))}</div>
      <a href="https://www.youtube.com/@ccmaswithken/playlists" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl border-2 border-line p-3 font-bold hover:bg-snow">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/ccmas-ken.png" alt="" width={48} height={48} className="size-12 rounded-xl bg-white shrink-0" />
        <span className="min-w-0"><span className="block font-black">CCMAS with Ken: playlists</span><span className="block text-xs text-muted">Whiteboard video playlists for ANA, PHS and BCH. Opens YouTube.</span></span></a>
      <p className="text-sm font-semibold text-muted">Done reading? Start the quiz below. You can also go straight to it any time.</p>
    </section>
  </div>);
}
