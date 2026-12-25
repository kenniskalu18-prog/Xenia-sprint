"use client";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { mixStyles } from "@/lib/mixStyles";
import { Mascot } from "@/components/Mascot";
import { Bee } from "@/components/Bee";
import { Icon, type IconName } from "@/components/Icons";
import { Md } from "@/components/ui";
import { MixDeck } from "@/components/MixDeck";
import { PartQuiz } from "@/app/(app)/atlas/quiz/quiz";
import { TypePicker, ALL_TYPES } from "@/components/TypePicker";
import { themeFor } from "@/lib/theme";
import { getMeta, startSync, jobState, subscribeJob, loadQuestions, loadLessons, loadSections, loadCards, loadDiagrams, type OMeta, type OQ, type OLesson, type OSection, type OCard, type ODia } from "@/lib/offline";

type View = "home" | "blitz" | "play" | "cards" | "deck" | "notes" | "read";
const kindOf = (t: string) => (/^Clinical Level/i.test(t) ? "clinical" : /^Final Boss/i.test(t) ? "boss" : "lesson");
const clean = (t: string) => t.replace(/^(Clinical Level|Final Boss):\s*/, "");
const COUNTS = [10, 20, 30, 50];

function useOnline() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    let dead = false;
    // A phone on Wi-Fi with no data still calls itself online, so ask the server.
    const f = async () => {
      let ok = navigator.onLine;
      if (ok) { try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 6000); ok = (await fetch(`/manifest.webmanifest?t=${Date.now()}`, { cache: "no-store", signal: c.signal })).ok; clearTimeout(t); } catch { ok = false; } }
      if (dead) return;
      setOn(ok);
      // This screen stood in for another page that failed to load: go to that page now that the connection works.
      if (ok && location.pathname !== "/offline") { try { if (Date.now() - Number(sessionStorage.getItem("xs-back-on") ?? 0) > 60000) { sessionStorage.setItem("xs-back-on", String(Date.now())); location.reload(); } } catch { /* ignore */ } }
    };
    void f(); window.addEventListener("online", f); window.addEventListener("offline", f); const i = setInterval(f, 15000);
    return () => { dead = true; clearInterval(i); window.removeEventListener("online", f); window.removeEventListener("offline", f); };
  }, []);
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

const Tile = ({ icon, title, sub, onClick, tone }: { icon: IconName; title: string; sub: string; onClick: () => void; tone: string }) => (
  <button type="button" onClick={onClick} className="oh-tile"><span className="oh-ic" style={{ background: tone }}><Icon name={icon} size={26} /></span><span className="flex-1 min-w-0 text-left"><span className="block font-black text-lg leading-tight">{title}</span><span className="block text-sm font-semibold text-muted">{sub}</span></span><span className="text-muted" style={{ rotate: "180deg", display: "grid" }} aria-hidden><Icon name="back" size={18} /></span></button>);

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** Offline mode is part of a plan. The phone remembers the answer, and asks again whenever there is a network. */
export default function OfflineHub() {
  const saved = useSyncExternalStore(() => () => {}, () => { try { return localStorage.getItem("xs-locked") === "1"; } catch { return false; } }, () => null);
  const [live, setLive] = useState<boolean | null>(null);
  useEffect(() => { supabaseBrowser().rpc("my_plan").then(({ data }) => { const st = (data as { state?: string } | null)?.state; if (!st) return; setLive(st === "locked"); try { if (st === "locked") localStorage.setItem("xs-locked", "1"); else localStorage.removeItem("xs-locked"); } catch { /* ignore */ } }); }, []);
  const locked = live ?? saved;
  if (locked === null) return null;
  if (!locked) return <Hub />;
  return (<div className="mx-auto max-w-sm space-y-3 pt-16 text-center">
    <h1 className="text-2xl font-black">Offline mode opens with a plan</h1>
    <p className="font-semibold text-muted">Pick a plan to download your modules and study without data.</p>
    <a data-noplay href="/plans" className="btn btn-theme w-full">SEE PLANS</a>
    <a href="/learn" className="block min-h-11 pt-2 font-black text-muted">Back to lessons</a>
  </div>);
}
function Hub() {
  const online = useOnline();
  const [meta, setMeta] = useState<OMeta | null | undefined>(undefined);
  const [view, setView] = useState<View>("home");
  const [job, setJob] = useState(jobState());
  useEffect(() => { setJob(jobState()); return subscribeJob(setJob); }, []);
  const prog = job.running ? job.prog ?? { phase: "Checking for updates", done: 0, total: 1 } : null;
  const err = job.err;
  useEffect(() => { getMeta().then(setMeta); }, [job.running, job.last]);
  const download = useCallback(() => { try { localStorage.setItem("xs-offline-auto", "on"); } catch { /* ignore */ } void startSync(); }, []);

  // Blitz state
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [styles, setStyles] = useState<Set<string>>(new Set(ALL_TYPES)); const [lvl, setLvl] = useState("mixed"); const [type, setType] = useState("all"); const [n, setN] = useState(20); const [secs, setSecs] = useState(0);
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
    if (styles.size !== ALL_TYPES.length) pool = pool.filter((q) => styles.has(q.qtype ?? "mcq"));
    const seen = new Set<string>(); pool = shuffle(pool).filter((q) => (seen.has(q.stem) ? false : (seen.add(q.stem), true)));
    setQs(mixStyles(pool, n)); setRun((r) => r + 1); setView("play");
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
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/home" aria-label="Back to home" className="oh-back"><Icon name="back" size={20} /></a>
      <div className="flex-1 min-w-0"><h1 className="text-2xl font-black leading-tight">Offline mode</h1><p className="text-sm font-semibold text-muted">{online ? "You are online. Everything below also works with data off." : "No connection. Everything below works from this device."}</p></div>
    </header>

    {view === "home" && <div className="flex justify-center -mt-1 mb-1" aria-hidden>{online ? <Bee pose="laptop" size={120} /> : <div className="flex items-end gap-2"><Bee pose="study" size={110} /><Mascot name="stetho" size={84} motion="bob" /></div>}</div>}
    {meta === undefined && <p className="text-muted font-bold">Loading</p>}

    {meta === null && <section className="bz-card">
      <div className="bz-title"><h2>Save your course to this device</h2></div>
      <p className="bz-hint">Downloads the notes, questions, flashcards and diagrams so you can practise with data switched off. It needs a connection once, then updates itself when you are online.</p>
      <button type="button" className="btn btn-theme !min-h-12" disabled={!online || !!prog} onClick={download}><Icon name="library" size={22} />{prog ? "Downloading" : online ? "Download now" : "Connect to download"}</button>
    </section>}

    {prog && (meta === null || prog.phase !== "Checking for updates") && <section className="bz-card" role="status">
      <div className="bz-title"><h2>{prog.phase}</h2><span className="bz-count">{Math.round((prog.done / Math.max(1, prog.total)) * 100)}%</span></div>
      <div className="h-3 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full bar-theme transition-all" style={{ width: `${Math.round((prog.done / Math.max(1, prog.total)) * 100)}%` }} /></div>
    </section>}
    {err && (online || !meta) && <p className="text-sm font-black text-bad-dark">{err}</p>}

    {meta && view === "home" && <>
      <div className="oh-tiles">
        <Tile icon="bolt" title="Blitz" sub={`${totalQ.toLocaleString()} questions to practise`} tone="var(--color-gold-dark)" onClick={() => setView("blitz")} />
        <Tile icon="cards" title="Flashcards and diagrams" sub="Flip through any topic" tone="var(--color-info)" onClick={() => setView("cards")} />
        <Tile icon="book" title="Notes" sub="Read every lesson" tone="var(--color-ok)" onClick={() => setView("notes")} />
      </div>
      <section className="bz-card">
        <div className="bz-title"><h2>Saved on this device</h2></div>
        <p className="bz-hint">{job.last === "uptodate" ? "Everything is up to date." : job.last === "updated" ? "Updated just now." : `Last updated ${when}.`} Quizzes that earn XP and the map need a connection.</p>
        <button type="button" className="btn btn-theme w-full !min-h-12" disabled={!online || !!prog} onClick={download}>{prog ? "Updating" : online ? "Check for updates" : "Update when online"}</button>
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
      <section className="bz-card"><div className="bz-title"><h2>Question types</h2></div>
        <TypePicker value={styles} onChange={setStyles} /></section>
      <div className="bz-go"><p>{sel.size === 0 ? "Pick at least one topic." : `Up to ${Math.min(n, avail)} questions. Practice only.`}</p>
        <button type="button" className="btn btn-theme !min-h-12" disabled={sel.size === 0 || avail === 0 || styles.size === 0} onClick={startBlitz}><Icon name="bolt" size={22} />Start</button></div>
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
