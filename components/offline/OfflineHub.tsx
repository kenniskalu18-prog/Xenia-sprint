"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/Icons";
import { Md } from "@/components/ui";
import { MixDeck } from "@/components/MixDeck";
import { PartQuiz } from "@/app/(app)/atlas/quiz/quiz";
import { themeFor } from "@/lib/theme";
import { getMeta, syncOffline, clearOffline, loadQuestions, loadLessons, loadSections, loadCards, loadDiagrams, type OMeta, type OQ, type OLesson, type OSection, type OCard, type ODia, type Progress } from "@/lib/offline";

type View = "home" | "blitz" | "play" | "cards" | "deck" | "notes" | "read";
const kindOf = (t: string) => (/^Clinical Level/i.test(t) ? "clinical" : /^Final Boss/i.test(t) ? "boss" : "lesson");
const clean = (t: string) => t.replace(/^(Clinical Level|Final Boss):\s*/, "");
const COUNTS = [10, 20, 30, 50];

function useOnline() {
  const [on, setOn] = useState(true);
  useEffect(() => { const f = () => setOn(navigator.onLine); f(); window.addEventListener("online", f); window.addEventListener("offline", f); return () => { window.removeEventListener("online", f); window.removeEventListener("offline", f); }; }, []);
  return on;
}

/** Module blocks with tickable topics. Used by Blitz (many), Flashcards and Notes (one). */
function Topics({ meta, sel, onPick, multi, need }: { meta: OMeta; sel: Set<string>; onPick: (id: string) => void; multi?: boolean; need?: (n: number) => boolean }) {
  const [open, setOpen] = useState<Set<string>>(new Set([meta.mods[0]?.id ?? ""]));
  const groups = meta.mods.map((m) => ({ m, items: meta.lessons.filter((l) => l.module_id === m.id && (need ? need(l.nq) : true)).sort((a, b) => a.position - b.position) })).filter((g) => g.items.length);
  return (<div className="bz-mods">{groups.map(({ m, items }) => {
    const o = open.has(m.id); const n = items.filter((l) => sel.has(l.id)).length; const all = n === items.length;
    return (<div key={m.id} className={`bz-mod ${n ? "has" : ""}`} style={themeFor(m.slug)}>
      <div className="bz-mh">
        {multi && <button type="button" className={`bz-tick ${all ? "on" : n ? "part" : ""}`} aria-label={`Select all of ${m.code}`} aria-pressed={all} onClick={() => items.forEach((l) => { if (all === sel.has(l.id)) onPick(l.id); })}>{all ? "✓" : n ? "–" : ""}</button>}
        <button type="button" className="bz-mt" aria-expanded={o} onClick={() => setOpen((s) => { const x = new Set(s); if (x.has(m.id)) x.delete(m.id); else x.add(m.id); return x; })}>
          <span className="bz-name"><b>{m.code}</b><em>{m.title}</em></span>
          <span className="bz-n">{multi && n ? `${n} of ${items.length}` : `${items.length} topics`}</span>
          <span className={`bz-chev ${o ? "up" : ""}`} aria-hidden><Icon name="back" size={16} /></span>
        </button></div>
      {o && <div className="bz-list">{items.map((l) => (<button key={l.id} type="button" aria-pressed={sel.has(l.id)} className={`bz-row ${sel.has(l.id) ? "on" : ""}`} onClick={() => onPick(l.id)}>
        {multi && <span className={`bz-tick ${sel.has(l.id) ? "on" : ""}`} aria-hidden>{sel.has(l.id) ? "✓" : ""}</span>}
        <span className="bz-name">{clean(l.title)}{kindOf(l.title) !== "lesson" && <em>{kindOf(l.title) === "clinical" ? "Clinical level" : "Final boss"}</em>}</span>
        <span className="bz-n">{l.nq}</span></button>))}</div>}
    </div>); })}</div>);
}

const Tile = ({ icon, title, sub, onClick }: { icon: IconName; title: string; sub: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="oh-tile"><span className="oh-ic"><Icon name={icon} size={26} /></span><span className="flex-1 min-w-0 text-left"><span className="block font-black text-lg leading-tight">{title}</span><span className="block text-sm font-semibold text-muted">{sub}</span></span><span className="text-muted" style={{ rotate: "180deg", display: "grid" }} aria-hidden><Icon name="back" size={18} /></span></button>);

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export default function OfflineHub() {
  const online = useOnline();
  const [meta, setMeta] = useState<OMeta | null | undefined>(undefined);
  const [view, setView] = useState<View>("home");
  const [prog, setProg] = useState<Progress | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { getMeta().then(setMeta); }, []);

  const download = useCallback(async () => {
    setErr(""); setProg({ phase: "Starting", done: 0, total: 1 });
    try { const m = await syncOffline(setProg); setMeta(m); } catch (e) { setErr(`The download did not finish (${e instanceof Error ? e.message : "unknown"}). Tap Download again. [build 3]`); }
    setProg(null);
  }, []);

  // Blitz state
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [style, setStyle] = useState("all"); const [lvl, setLvl] = useState("mixed"); const [type, setType] = useState("all"); const [n, setN] = useState(20); const [secs, setSecs] = useState(0);
  const [qs, setQs] = useState<OQ[]>([]); const [run, setRun] = useState(0);
  // Cards state
  const [cardSel, setCardSel] = useState<string | null>(null);
  const [deck, setDeck] = useState<{ cards: OCard[]; dia: ODia[]; title: string } | null>(null);
  // Notes
  const [lesson, setLesson] = useState<{ l: OLesson; secs: OSection[] } | null>(null);

  const toggle = (id: string) => setSel((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const startBlitz = async () => {
    const all = await loadQuestions();
    let pool = all.filter((q) => sel.has(q.lesson_id));
    if (lvl !== "mixed") pool = pool.filter((q) => (lvl === "easy" ? q.d === 1 : lvl === "medium" ? q.d === 2 : q.d >= 3));
    if (type === "diagrams") pool = pool.filter((q) => q.image); else if (type === "clinical") pool = pool.filter((q) => q.kind === "clinical");
    if (style === "mcq") pool = pool.filter((q) => !q.qtype || q.qtype === "mcq"); else if (style === "type") pool = pool.filter((q) => q.qtype === "type" || q.qtype === "fill"); else if (style === "mcq_type") pool = pool.filter((q) => !q.qtype || ["mcq", "type", "fill"].includes(q.qtype));
    const seen = new Set<string>(); pool = shuffle(pool).filter((q) => (seen.has(q.stem) ? false : (seen.add(q.stem), true)));
    setQs(pool.slice(0, n)); setRun((r) => r + 1); setView("play");
  };
  const avail = useMemo(() => {
    if (!meta) return 0; return meta.lessons.filter((l) => sel.has(l.id)).reduce((a, l) => a + l.nq, 0);
  }, [meta, sel]);
  const openDeck = async (id: string) => {
    const l = meta?.lessons.find((x) => x.id === id); if (!l) return;
    const [c, d] = await Promise.all([loadCards(), loadDiagrams()]);
    setDeck({ cards: c.filter((x) => x.lesson_id === id), dia: d.filter((x) => x.lesson_id === id), title: clean(l.title) }); setView("deck");
  };
  const openNote = async (id: string) => {
    const [ls, ss] = await Promise.all([loadLessons(), loadSections()]);
    const l = ls.find((x) => x.id === id); if (!l) return;
    setLesson({ l, secs: ss.filter((s) => s.lesson_id === id).sort((a, b) => a.position - b.position) }); setView("read");
  };
  const localMap = useMemo(() => new Map(qs.map((q) => [q.id, q])), [qs]);

  const when = meta ? new Date(meta.at).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "";
  const totalQ = meta ? meta.lessons.reduce((a, l) => a + l.nq, 0) : 0;
  const back = (to: View) => <button type="button" className="text-sm font-black text-info" onClick={() => setView(to)}>‹ Back</button>;

  if (view === "play" && qs.length) return <PartQuiz key={run} qs={qs} count={qs.length} title="Offline Blitz" timed={secs > 0} limit={secs || 20} leave="/offline" local={localMap} />;

  return (<div className="themed oh">
    <header className="oh-head">
      {online ? <Link href="/home" aria-label="Back to the app" className="oh-back"><Icon name="back" size={20} /></Link> : <span className="oh-dot" aria-hidden />}
      <div className="flex-1 min-w-0"><h1 className="text-2xl font-black leading-tight">Offline practice</h1><p className="text-sm font-semibold text-muted">{online ? "You are online. Everything below also works with data off." : "No connection. Everything below works from this device."}</p></div>
    </header>

    {meta === undefined && <p className="text-muted font-bold">Loading</p>}

    {meta === null && <section className="bz-card">
      <div className="bz-title"><h2>Save your course to this device</h2></div>
      <p className="bz-hint">Downloads the notes, questions, flashcards and diagrams so you can practise with data switched off. It needs a connection once, then updates itself when you are online.</p>
      <button type="button" className="btn btn-theme !min-h-12" disabled={!online || !!prog} onClick={download}><Icon name="library" size={22} />{prog ? "Downloading" : online ? "Download now" : "Connect to download"}</button>
    </section>}

    {prog && <section className="bz-card" role="status">
      <div className="bz-title"><h2>{prog.phase}</h2><span className="bz-count">{Math.round((prog.done / Math.max(1, prog.total)) * 100)}%</span></div>
      <div className="h-3 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full bar-theme transition-all" style={{ width: `${Math.round((prog.done / Math.max(1, prog.total)) * 100)}%` }} /></div>
    </section>}
    {err && <p className="text-sm font-black text-bad-dark">{err}</p>}

    {meta && view === "home" && <>
      <div className="oh-tiles">
        <Tile icon="bolt" title="Blitz" sub={`${totalQ.toLocaleString()} questions to practise`} onClick={() => setView("blitz")} />
        <Tile icon="cards" title="Flashcards and diagrams" sub="Flip through any topic" onClick={() => setView("cards")} />
        <Tile icon="book" title="Notes" sub="Read every lesson" onClick={() => setView("notes")} />
        <Link href="/library" className="oh-tile"><span className="oh-ic"><Icon name="library" size={26} /></span><span className="flex-1 min-w-0 text-left"><span className="block font-black text-lg leading-tight">Slides and textbooks</span><span className="block text-sm font-semibold text-muted">Anything you opened or saved for offline</span></span><span className="text-muted" style={{ rotate: "180deg", display: "grid" }} aria-hidden><Icon name="back" size={18} /></span></Link>
      </div>
      <section className="bz-card">
        <div className="bz-title"><h2>Saved on this device</h2></div>
        <p className="bz-hint">Updated {when}. Quizzes that earn XP and the map need a connection.</p>
        <div className="flex gap-2">
          <button type="button" className="btn flex-1 !min-h-12" disabled={!online || !!prog} onClick={download}>{online ? "Update now" : "Update when online"}</button>
          <button type="button" className="btn !min-h-12" disabled={!!prog} onClick={async () => { await clearOffline(); try { localStorage.removeItem("xs-offline-at"); } catch { /* ignore */ } setMeta(null); }}>Remove</button>
        </div>
      </section>
    </>}

    {meta && view === "blitz" && <>
      {back("home")}
      <section className="bz-card"><div className="bz-title"><h2>Topics</h2><span className="bz-count">{sel.size} selected</span></div>
        <Topics meta={meta} sel={sel} onPick={toggle} multi need={(q) => q > 0} /></section>
      <section className="bz-card"><div className="bz-title"><h2>How many questions</h2></div>
        <div className="bz-chips">{COUNTS.map((c) => <button key={c} type="button" className={n === c ? "on" : ""} onClick={() => setN(c)}>{c}</button>)}</div></section>
      <section className="bz-card"><div className="bz-title"><h2>Timer</h2></div>
        <div className="bz-chips">{[0, 20, 30, 60].map((s) => <button key={s} type="button" className={secs === s ? "on" : ""} onClick={() => setSecs(s)}>{s ? `${s}s` : "Not timed"}</button>)}</div></section>
      <section className="bz-card"><div className="bz-title"><h2>Difficulty and type</h2></div>
        <div className="bz-seg">{["mixed", "easy", "medium", "hard"].map((v) => <button key={v} type="button" className={lvl === v ? "on" : ""} onClick={() => setLvl(v)}>{v[0].toUpperCase() + v.slice(1)}</button>)}</div>
        <div className="bz-seg">{[["all", "All"], ["diagrams", "Diagrams"], ["clinical", "Clinical"]].map(([v, l]) => <button key={v} type="button" className={type === v ? "on" : ""} onClick={() => setType(v)}>{l}</button>)}</div></section>
      <section className="bz-card"><div className="bz-title"><h2>Question style</h2></div>
        <div className="bz-styles">{[["all", "Mixed", "Every question style"], ["mcq", "Multiple choice", "Pick the answer"], ["mcq_type", "Choice and typing", "Pick or type the answer"], ["type", "Typing only", "Type every answer"]].map(([v, t, d]) => <button key={v} type="button" className={style === v ? "on" : ""} onClick={() => setStyle(v)}><b>{t}</b><span>{d}</span></button>)}</div></section>
      <div className="bz-go"><p>{sel.size === 0 ? "Pick at least one topic." : `Up to ${Math.min(n, avail)} questions. Practice only.`}</p>
        <button type="button" className="btn btn-theme !min-h-12" disabled={sel.size === 0 || avail === 0} onClick={startBlitz}><Icon name="bolt" size={22} />Start</button></div>
    </>}

    {meta && view === "cards" && <>{back("home")}
      <section className="bz-card"><div className="bz-title"><h2>Choose a topic</h2></div>
        <Topics meta={meta} sel={new Set(cardSel ? [cardSel] : [])} onPick={(id) => { setCardSel(id); openDeck(id); }} /></section></>}
    {view === "deck" && deck && <>{back("cards")}
      <h2 className="text-xl font-black">{deck.title}</h2>
      {deck.cards.length + deck.dia.length === 0 ? <p className="text-muted font-bold">No cards for this topic yet.</p> : <MixDeck diagrams={deck.dia} cards={deck.cards} tone="var(--t)" />}</>}

    {meta && view === "notes" && <>{back("home")}
      <section className="bz-card"><div className="bz-title"><h2>Choose a lesson</h2></div>
        <Topics meta={meta} sel={new Set()} onPick={openNote} /></section></>}
    {view === "read" && lesson && <>{back("notes")}
      <article className="space-y-4">
        <h2 className="text-2xl font-black">{clean(lesson.l.title)}</h2>
        {lesson.l.objectives && lesson.l.objectives.length > 0 && <section className="bz-card"><div className="bz-title"><h2>Objectives</h2></div><ul className="list-disc pl-5 text-sm font-semibold space-y-1">{lesson.l.objectives.map((o, i) => <li key={i}>{o}</li>)}</ul></section>}
        {lesson.l.body && <div className="prose-lesson"><Md text={lesson.l.body} /></div>}
        {lesson.secs.map((s) => <section key={s.id} className="bz-card"><div className="bz-title"><h2>{s.title}</h2></div><div className="prose-lesson"><Md text={s.body} /></div>{s.summary && <p className="bz-hint">{s.summary}</p>}</section>)}
      </article></>}
  </div>);
}
