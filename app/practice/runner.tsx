"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { practiceAnswerAction, type PracticeResult } from "../(app)/actions";
import { sfx } from "@/lib/sfx";
import { Bee } from "@/components/Bee";
import { Icon } from "@/components/Icons";
import { OptText } from "@/components/XQuestion";

export type PQ = { id: string; stem: string; image?: string | null; options: { id: string; text: string }[] };
const NEED = 7;
const ROUND = 10;
const SECS = 10;

export function PracticeFlow({ free = false, questions, hearts, progress }: { free?: boolean; questions: PQ[]; hearts: number; progress: { correct: number; asked: number } }) {
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [fb, setFb] = useState<PracticeResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [hl, setHl] = useState(hearts);
  const [pr, setPr] = useState(progress.correct);
  const [asked, setAsked] = useState(progress.asked);
  const [lost, setLost] = useState(false);
  const [left, setLeft] = useState(SECS);
  const [timedOut, setTimedOut] = useState(false);
  const expireRef = useRef<() => void>(() => {});
  const [won, setWon] = useState(false);
  const [log, setLog] = useState<Record<string, { chosen: string; fb: PracticeResult }>>({});
  const [view, setView] = useState<number | null>(null);
  const q = questions[idx];
  const live = !!q && !fb && !won && !lost && view === null && (free || hearts < 5);
  useEffect(() => {
    if (!live) return;
    const end = Date.now() + SECS * 1000; setLeft(SECS); let fired = false;
    const t = setInterval(() => { const r = Math.max(0, Math.ceil((end - Date.now()) / 1000)); setLeft(r); if (r <= 0 && !fired) { fired = true; clearInterval(t); expireRef.current(); } }, 200);
    return () => clearInterval(t);
  }, [live, q?.id]);
  expireRef.current = () => { if (!busy) void check(true); };

  const bar = (
    <header className="sticky top-0 z-10 bg-white"><div className="max-w-2xl mx-auto flex items-center gap-4 px-4 h-16">
      <Link href="/learn" aria-label="Leave practice" className="text-[#afafaf] hover:text-ink"><Icon name="close" size={28} /></Link>
      <div role="progressbar" aria-label="Questions answered in this round" aria-valuenow={asked} aria-valuemin={0} aria-valuemax={ROUND} className="flex-1 h-4 rounded-full bg-line overflow-hidden">
        <div className="h-full rounded-full bg-bad transition-all duration-300" style={{ width: `${(asked / ROUND) * 100}%` }} /></div>
      <span className="hearts-pill text-lg" aria-label={`${hl} hearts`}><Icon name="heart" size={28} />{hl}</span>
    </div></header>);
  const footer = (c: React.ReactNode) => <div className="fixed bottom-0 inset-x-0 z-20 border-t-2 border-line bg-white"><div className="max-w-2xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex gap-3 items-center">{c}</div></div>;

  if (!free && hearts >= 5 && !won) return (<div className="themed">{bar}<div className="max-w-md mx-auto px-4 pt-6 text-center space-y-4 pb-36"><Bee pose="congrats" size={150} /><h1 className="text-3xl">Hearts are full</h1><p className="font-bold text-muted">You have all 5 hearts. Practice is here for when you run low.</p></div>{footer(<Link href="/learn" className="btn btn-theme w-full !min-h-14">Back to learning</Link>)}</div>);

  if (won) return (<div className="themed">{bar}<div className="max-w-md mx-auto px-4 pt-6 text-center space-y-4 pb-36 pop"><Bee pose="congrats" size={170} /><h1 className="text-3xl">Heart earned!</h1>
    <div className="flex justify-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`heart-slot ${i < hl ? "" : "empty"}`}><Icon name="heart" size={32} /></span>)}</div>
    <p className="font-bold text-muted">You got {pr} right. You now have {hl} of 5 hearts.</p></div>
    {footer(<>{hl < 5 && <button className="btn flex-1 !min-h-14" onClick={() => { setWon(false); setPr(0); setAsked(0); setTimedOut(false); setFb(null); setChosen(null); setIdx((i) => i + 1); }}>Practice more</button>}<Link href="/learn" className="btn btn-theme flex-1 !min-h-14">Continue</Link></>)}</div>);

  if (lost) return (<div className="themed">{bar}<div className="max-w-md mx-auto px-4 pt-6 text-center space-y-4 pb-36 pop"><Bee pose="encourage" size={150} /><h1 className="text-3xl">Not this time</h1><p className="font-bold text-muted">You need {NEED} correct out of {ROUND} to earn a heart. Every question gets {SECS} seconds. Try a fresh round.</p></div>{footer(<><Link href="/learn" className="btn flex-1 !min-h-14">Back to learning</Link><button className="btn btn-theme flex-1 !min-h-14" onClick={() => window.location.reload()}>Try again</button></>)}</div>);

  if (!q && free) return (<div className="themed">{bar}<div className="max-w-md mx-auto px-4 pt-6 text-center space-y-4 pb-36"><Bee pose="congrats" size={150} /><h1 className="text-3xl">That is today's 10</h1><p className="font-bold text-muted">10 new free questions open tomorrow.</p><Link data-noplay href="/plans" className="btn btn-theme w-full">SEE PLANS</Link><Link href="/learn" className="btn w-full">Back to lessons</Link></div></div>);
  if (!q) return (<div className="themed">{bar}<div className="max-w-md mx-auto px-4 pt-6 text-center space-y-4 pb-36"><Bee pose="encourage" size={150} /><h1 className="text-3xl">No more questions right now</h1><p className="font-bold text-muted">You have used all the practice questions available. Come back later, or finish more lessons. Your round stands at {pr} correct out of {asked} answered.</p></div>{footer(<Link href="/learn" className="btn btn-theme w-full !min-h-14">Back to learning</Link>)}</div>);

  const check = async (timeout = false) => {
    if ((!chosen && !timeout) || busy) return;
    setBusy(true);
    const r = await practiceAnswerAction(q.id, timeout ? null : chosen);
    setBusy(false);
    if (!r) { setIdx((i) => i + 1); setChosen(null); return; }
    setTimedOut(timeout); setFb(r); setPr(r.progress); setAsked(r.asked); setHl(r.hearts); window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: r.hearts } })); setLog((l) => ({ ...l, [q.id]: { chosen: chosen ?? "", fb: r } }));
    if (r.correct) sfx.correct(); else sfx.wrong();
    if (r.earned) setTimeout(() => sfx.finish(), 400);
  };
  const next = () => { if (fb?.earned) { setWon(true); return; } if (fb?.done) { setLost(true); return; } setTimedOut(false); setFb(null); setChosen(null); setIdx((i) => i + 1); };

  if (view !== null && questions[view]) {
    const vq = questions[view]; const e = log[vq.id];
    const back = () => setView(view + 1 >= idx ? null : view + 1);
    return (<div className="themed">{bar}
      <section className="max-w-2xl mx-auto px-4 pt-6 pb-56 space-y-5" aria-label="Review earlier question">
        <div className="text-xs font-black uppercase tracking-widest text-muted">Reviewing an earlier question</div>
        <h2 className="text-2xl leading-snug">{vq.stem}</h2>
        {vq.image && <figure className="qfig"><img src={`/media/${vq.image}`} alt="Diagram for this question." /></figure>}
        <div className="space-y-3">{vq.options.map((o, k) => { const right = e?.fb.correct_option_id === o.id; const wrong = e?.chosen === o.id && !e.fb.correct; return (
          <div key={o.id} className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 p-4 font-bold ${right ? "opt-ok" : wrong ? "opt-bad" : "border-line"}`}>
            <span className={`grid place-items-center size-7 rounded-lg border-2 text-xs font-black ${right ? "border-ok bg-ok text-white" : wrong ? "border-bad bg-bad text-white" : "border-line text-muted"}`}>{right ? "✓" : wrong ? "✗" : String.fromCharCode(65 + k)}</span><OptText t={o.text} /></div>); })}</div>
        {e?.fb.explanation && <div className={`rounded-2xl p-3 text-sm font-bold ${e.fb.correct ? "fb-ok" : "fb-bad"}`}><b>{e.fb.correct ? "Correct!" : "Not quite."}</b> {e.fb.explanation}</div>}
      </section>
      {footer(<>{view > 0 && <button className="btn flex-1 !min-h-14" onClick={() => setView(view - 1)}>Previous</button>}<button className="btn btn-theme flex-1 !min-h-14" onClick={back}>{view + 1 >= idx ? "Back to current question" : "Next"}</button></>)}
    </div>);
  }

  return (<div className="themed">{bar}
    <section className="max-w-2xl mx-auto px-4 pt-6 pb-56 space-y-5" aria-label="Practice">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-black uppercase tracking-widest text-muted whitespace-nowrap">Question {Math.min(asked + 1, ROUND)} of {ROUND}</div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="sec-chip !bg-ok-soft !text-ok-dark">{pr} of {ROUND} correct</span>
          <span className="text-xs font-black uppercase tracking-widest text-muted">Need {NEED} to earn a heart</span></div>
        <div className="flex items-center gap-3" aria-hidden={!!fb}>
          <div role="progressbar" aria-label="Time left" aria-valuenow={left} aria-valuemin={0} aria-valuemax={SECS} className="flex-1 h-2.5 rounded-full bg-line overflow-hidden">
            <div className={`h-full rounded-full ${left <= 3 ? "bg-bad" : "bg-info"}`} style={{ width: fb ? "0%" : `${(left / SECS) * 100}%`, transition: "width 1s linear" }} /></div>
          <span className={`text-sm font-black tabular-nums w-10 text-right ${left <= 3 && !fb ? "text-bad" : "text-muted"}`}>{fb ? "" : `${left}s`}</span></div>
      </div>
      <h2 className="text-2xl leading-snug">{q.stem}</h2>
      {q.image && <figure className="qfig"><img key={q.image} src={`/media/${q.image}`} alt="Diagram for this question." loading="eager" decoding="async" /></figure>}
      <div role="radiogroup" className="space-y-3">
        {q.options.map((o, k) => { const on = chosen === o.id; const isRight = fb && fb.correct_option_id === o.id; const isWrong = fb && on && !fb.correct; return (
          <label key={o.id} className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 p-4 font-bold ${fb ? "cursor-default" : "cursor-pointer active:translate-y-px"} ${isRight ? "opt-ok" : isWrong ? "opt-bad shake" : on ? "border-info bg-info-soft text-info-dark" : "border-line"}`}>
            <input type="radio" name={q.id} className="sr-only" checked={on} disabled={!!fb} onChange={() => setChosen(o.id)} />
            <span className={`grid place-items-center size-7 rounded-lg border-2 text-xs font-black ${isRight ? "border-ok bg-ok text-white" : isWrong ? "border-bad bg-bad text-white" : on ? "border-info bg-info text-white" : "border-line text-muted"}`} aria-hidden>{isRight ? "✓" : isWrong ? "✗" : String.fromCharCode(65 + k)}</span>
            <OptText t={o.text} /></label>); })}
      </div>
    </section>
    {fb ? <div className={`fb fixed bottom-0 inset-x-0 z-20 ${fb.correct ? "fb-ok" : "fb-bad"}`} role="status"><div className="max-w-2xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3">
        <div className="flex items-start gap-3"><span className={`grid place-items-center size-10 rounded-full text-white text-xl font-black shrink-0 ${fb.correct ? "bg-ok" : "bg-bad"}`} aria-hidden>{fb.correct ? "✓" : "✗"}</span>
          <div className="min-w-0"><div className="text-xl font-black">{fb.correct ? "Correct!" : timedOut ? "Time is up" : "Not quite"}</div>{fb.explanation && <p className="text-sm font-bold mt-1 leading-snug">{fb.explanation}</p>}</div></div>
        <button data-enter className={`btn w-full !min-h-14 !text-base ${fb.correct ? "btn-ok" : "btn-bad"}`} onClick={next}>{fb.earned ? "Collect heart" : fb.done ? "See result" : "Continue"}</button></div></div>
      : footer(<button data-enter className="btn btn-theme flex-1 !min-h-14 !text-base" disabled={!chosen || busy} onClick={() => check()}>{busy ? "Checking…" : "Check"}</button>)}
  </div>);
}
