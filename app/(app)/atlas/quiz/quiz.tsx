"use client";
import { StudySound } from "@/components/StudySound";
import { FbMascot } from "@/components/Mascot";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { sectionCheckAction, gradeXAction, legendaryChargeAction, legendaryRefillAction } from "../../actions";
import { ShareLink } from "@/components/ShareLink";
import { Gem, Gold } from "@/components/Currency";
import { XAnswer, OptText, AnsText } from "@/components/XQuestion";
import { isX, keepOrder, xInit, xReady, xAnswerText, timeFactor } from "@/lib/xq";
import { Icon } from "@/components/Icons";
import { Bee } from "@/components/Bee";
import { sfx } from "@/lib/sfx";
import { ShareQuestion, ExplainAnswer } from "@/components/AnswerExtras";
import { FlagButton } from "@/components/FlagButton";
import type { SecQ } from "@/components/Sections";
import { gradeLocal, type OQ } from "@/lib/offline";

type LogRow = { stem: string; mine?: string; right: string; ok: boolean };
type Fb = { correct: boolean; correct_option_id: string; explanation: string; key?: unknown };
const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/** Practice quiz for the Atlas and Blitz. Same behaviour as the lesson quiz: timer, progress, Check, feedback sheet. No hearts, no XP. */
export function PartQuiz({ exam = false, qs, count, title = "Quiz", timed = true, limit = 20, leave = "/atlas", ordered = false, saveKey, resume = false, local, onDone, practiceNote, coinRun }: { exam?: boolean; coinRun?: { cost: number; gold: number; gems: number; maxMiss: number }; onDone?: (good: number, total: number, answered: number) => Promise<{ xp: number; passed: boolean } | null>; practiceNote?: string; local?: Map<string, OQ>; qs: SecQ[]; count: number; title?: string; timed?: boolean; limit?: number; leave?: string; ordered?: boolean; saveKey?: string; resume?: boolean }) {
  type Saved = { set: SecQ[]; i: number; good: number; log: LogRow[]; timed: boolean; limit: number };
  const SK = saveKey ? `xs-pq:${saveKey}` : null;
  const [stored, setStored] = useState<Saved | null>(null);
  const [booted, setBooted] = useState(!resume);
  const timedE = stored ? stored.timed : timed, limitE = stored ? stored.limit : limit;
  const [round, setRound] = useState(0);
  const set = useMemo(() => stored ? stored.set : (ordered ? qs : shuffle(qs)).slice(0, count).map((q) => ({ ...q, options: isX(q) || keepOrder(q.options) || (q.options.length === 2 && q.options[0].text === "True") ? q.options : shuffle(q.options) })), [qs, count, round, ordered, stored]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [val, setVal] = useState<unknown>(null);
  const [fb, setFb] = useState<Fb | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [busy, setBusy] = useState(false);
  const [good, setGood] = useState(0);
  const [log, setLog] = useState<LogRow[]>([]);
  const q = set[i];
  const done = i >= set.length;
  const [award, setAward] = useState<{ xp: number; passed: boolean } | null>(null);
  // Coin runs (Legendary): every answer costs coins; at zero the run pauses until the learner refills with diamonds or gives up.
  const [gold, setGold] = useState(coinRun?.gold ?? 0), [gems, setGems] = useState(coinRun?.gems ?? 0);
  const [broke, setBroke] = useState(!!coinRun && coinRun.gold < coinRun.cost);
  const [wrong, setWrong] = useState(0), [refillMsg, setRefillMsg] = useState<string | null>(null), [refilling, setRefilling] = useState(false);
  const stopAt = useRef<number | null>(null);
  useEffect(() => { if (!done || !onDone || set.length === 0) return; let live = true; onDone(good, set.length, stopAt.current ?? set.length).then((r) => { if (live) setAward(r); }).catch(() => {}); return () => { live = false; }; }, [done, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const LIMIT = q ? Math.max(8, Math.round(limitE * timeFactor(q))) : limitE;
  const [left, setLeft] = useState(LIMIT);
  const expire = useRef<() => void>(() => {});
  const x = !!q && isX(q);
  useEffect(() => { if (!resume || !SK) return; try { const r = JSON.parse(localStorage.getItem(SK) ?? "null") as Saved | null; if (r && Array.isArray(r.set)) { setStored(r); setI(r.i); setGood(r.good); setLog(r.log); } } catch { /* none */ } setBooted(true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!SK || !booted || set.length === 0) return; try { if (i >= set.length) localStorage.removeItem(SK); else localStorage.setItem(SK, JSON.stringify({ set, i: fb ? i + 1 : i, good, log, timed: timedE, limit: limitE })); } catch { /* full */ } }, [i, good, log.length, set, booted, !!fb]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (q) setVal(isX(q) ? xInit(q) : null); }, [q?.id, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!q || fb || !timedE || broke) return;
    const end = Date.now() + LIMIT * 1000; setLeft(LIMIT); let fired = false;
    const t = setInterval(() => { const r = Math.max(0, Math.ceil((end - Date.now()) / 1000)); setLeft(r); if (r <= 0 && !fired) { fired = true; clearInterval(t); expire.current(); } }, 200);
    return () => clearInterval(t);
  }, [q?.id, fb, timedE, broke]); // eslint-disable-line react-hooks/exhaustive-deps

  const note = (r: Fb, why?: boolean) => {
    setFb(r); setTimedOut(!!why);
    if (r.correct) { setGood((g) => g + 1); sfx.correct(); }
    else { sfx.wrong(); setWrong((w) => w + 1); }
    if (coinRun) void legendaryChargeAction().then((c) => setGold(c.gold));
  };
  const ready = x ? xReady(q, val) : !!chosen;
  const check = async () => {
    if (!q || !ready || busy || fb) return; setBusy(true);
    if (x) { const lq = local?.get(q.id); const r = lq ? gradeLocal(lq, val) as { correct: boolean; option: string; explanation: string; key: unknown } : await gradeXAction(q.id, val); setBusy(false); if (!r) { setI((n) => n + 1); return; } note({ correct: r.correct, correct_option_id: r.option, explanation: r.explanation, key: r.key }); return; }
    const lq = local?.get(q.id); const r = lq ? gradeLocal(lq, chosen) : await sectionCheckAction(q.id, chosen!); setBusy(false);
    if (!r) { setI((n) => n + 1); setChosen(null); return; }
    note(r as Fb);
  };
  const timeout = async () => {
    if (!q || busy || fb) return; setBusy(true);
    if (x) { const lq = local?.get(q.id); const r = lq ? gradeLocal(lq, xInit(q)) as { correct: boolean; option: string; explanation: string; key: unknown } : await gradeXAction(q.id, xInit(q)); setBusy(false); if (r) note({ correct: false, correct_option_id: r.option, explanation: r.explanation, key: r.key }, true); return; }
    const wrong = q.options.find((o) => o.id !== chosen)?.id ?? q.options[0].id;
    const lq = local?.get(q.id); const r = lq ? gradeLocal(lq, wrong) : await sectionCheckAction(q.id, wrong); setBusy(false);
    if (r) note({ ...(r as Fb), correct: false }, true);
  };
  expire.current = () => { if (ready && !x) check(); else if (ready && x) check(); else timeout(); };
  const next = () => {
    setFb(null); setChosen(null); setTimedOut(false);
    if (coinRun && wrong > coinRun.maxMiss) { stopAt.current = i + 1; setI(set.length); return; }
    setI((n) => n + 1);
    if (coinRun && gold < coinRun.cost && i + 1 < set.length) setBroke(true);
  };
  const giveUp = () => { stopAt.current = i; setBroke(false); setI(set.length); };
  const refill = async (pack: "small" | "full") => {
    setRefilling(true); setRefillMsg(null); const r = await legendaryRefillAction(pack); setRefilling(false);
    if (r.ok) { setGold(r.gold ?? 0); setGems(r.gems ?? 0); setBroke(false); sfx.correct(); }
    else { if (typeof r.gems === "number") setGems(r.gems); setRefillMsg(r.why === "not enough diamonds" ? "You do not have enough diamonds for that." : (r.why ?? "Could not refill. Try again.")); }
  };
  const again = () => { stopAt.current = null; setWrong(0); if (coinRun && gold < coinRun.cost) setBroke(true); setAward(null); setRound((r) => r + 1); setI(0); setGood(0); setLog([]); setFb(null); setChosen(null); };

  const pct = set.length ? Math.round(((done ? set.length : i) / set.length) * 100) : 0;
  const urgent = left <= 5;
  const shell = (children: React.ReactNode) => <div className="themed fixed inset-0 z-40 flex flex-col bg-paper">{children}</div>;
  const top = (
    <header className="shrink-0 bg-paper border-b-2 border-line" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 6px)" }}>
      <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 h-14">
        <Link href={leave} aria-label="Leave quiz" className="grid place-items-center size-10 -ml-2 rounded-full text-muted hover:text-ink"><Icon name="close" size={26} /></Link>
        <div role="progressbar" aria-label="Quiz progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="flex-1 h-4 rounded-full bg-line overflow-hidden">
          <div className="h-full rounded-full bar-theme transition-all duration-300 relative" style={{ width: `${pct}%` }}><span className="absolute inset-x-2 top-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,.35)" }} /></div></div>
        {coinRun && <span className="inline-flex items-center gap-1 rounded-full bg-snow px-2.5 py-1 text-sm font-black tabular-nums" aria-label={`${gold} coins`}><Gold size={18} />{gold}</span>}
        <StudySound />
        <span className="text-xs font-black uppercase tracking-widest text-muted tabular-nums min-w-[3.2rem] text-right">{Math.min(i + 1, set.length)}/{set.length}</span>
      </div>
      {timedE && !done && (<div className="max-w-2xl mx-auto flex items-center gap-3 px-4 pb-3 h-8" role="timer" aria-label={fb ? "Answered" : `${left} seconds left`}>
        <div className="flex-1 h-2.5 rounded-full bg-line overflow-hidden"><div className={`h-full rounded-full ${urgent && !fb ? "bg-bad" : "bar-theme"}`} style={{ width: fb ? "0%" : `${(left / LIMIT) * 100}%`, transition: "width .25s linear" }} /></div>
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-black tabular-nums min-w-[3.4rem] text-center ${urgent && !fb ? "bg-bad-soft text-bad-dark" : "bg-snow text-muted"}`}>{fb ? "Done" : `${left}s`}</span></div>)}
    </header>);
  const foot = (c: React.ReactNode) => (
    <div className="shrink-0 border-t-2 border-line bg-paper"><div className="max-w-2xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex gap-3 items-center">{c}</div></div>);

  if (!booted) return null;
  if (resume && set.length === 0) return shell(<div className="flex-1 grid place-items-center p-6 text-center space-y-3"><div><p className="font-black text-lg">No saved Blitz found</p><Link href={leave} className="btn btn-theme mt-4 inline-flex">Back to Blitz</Link></div></div>);
  if (done) return shell(<>
    {top}
    <div className="flex-1 overflow-y-auto"><div className="max-w-2xl mx-auto px-4 py-5 space-y-5 text-center">
      <Bee pose={good === set.length ? "congrats" : good / set.length >= 0.5 ? "celebrate" : "encourage"} size={150} />
      <h1 className="text-3xl">{coinRun && award && !award.passed ? "Nice try!" : good === set.length ? "Perfect score!" : good / set.length >= 0.5 ? "Nice work!" : "Keep going!"}</h1>
      <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
        <div className="rounded-2xl border-2 border-ok bg-ok-soft p-3"><div className="text-[11px] font-black uppercase tracking-widest text-ok-dark">Correct</div><div className="text-2xl font-black text-ok-dark">{good}/{set.length}</div></div>
        <div className="rounded-2xl border-2 border-info bg-info-soft p-3"><div className="text-[11px] font-black uppercase tracking-widest text-info-dark">Accuracy</div><div className="text-2xl font-black text-info-dark">{set.length ? Math.round((good / set.length) * 100) : 0}%</div></div></div>
      {award && award.xp > 0 && <div className="rounded-2xl border-2 border-gold bg-paper p-3 max-w-sm mx-auto font-black">{coinRun && !award.passed ? `You earned ${award.xp} XP` : `+${award.xp} XP`}</div>}
      <p className="text-xs font-bold text-muted">{practiceNote ?? `${title}. Practice only: no hearts lost and no XP.`}</p>
      {log.length > 0 && <div className="space-y-2 text-left"><h2 className="text-lg">Review</h2>{log.map((m, k) => <div key={k} className={`rounded-2xl border-2 p-3 ${m.ok ? "border-ok bg-ok-soft" : "border-bad bg-bad-soft"}`}><p className="font-black text-sm">{k + 1}. {m.stem}</p>{!m.ok && m.mine && <p className="text-sm font-bold text-bad-dark mt-1">Your answer: {m.mine}</p>}<p className="text-sm font-bold text-ok-dark mt-1">{m.ok ? "Correct: " : "Right answer: "}{m.right}</p></div>)}</div>}
    </div></div>
    {foot(<><button type="button" className="btn flex-1 !min-h-14" onClick={again}>Try again</button>{typeof window !== "undefined" && /\/blitz\/[^/]+\/play$/.test(window.location.pathname) && window.location.search.includes("l=") && <ShareLink path={window.location.pathname + window.location.search} label="this Blitz" className="btn !min-h-14 !px-4" />}<Link href={leave} className="btn btn-theme flex-1 !min-h-14 !text-base">Done</Link></>)}
  </>);

  return shell(<>
    {top}
    {broke && coinRun && (<div className="absolute inset-0 z-50 flex items-end bg-black/60" role="dialog" aria-modal="true" aria-label="Recharge coins">
      <div className="w-full bg-paper rounded-t-3xl border-t-2 border-line p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4 max-w-2xl mx-auto">
        <div className="flex items-center gap-3"><Bee pose="encourage" size={72} label="" /><div><h2 className="text-2xl leading-tight">Don&apos;t lose your progress</h2><p className="font-bold text-muted">Recharge to keep going!</p></div></div>
        <div className="flex items-center justify-between rounded-2xl bg-snow px-4 py-2 text-sm font-black"><span className="inline-flex items-center gap-1.5"><Gold size={20} />{gold} coins</span><span className="inline-flex items-center gap-1.5"><Gem size={20} />{gems} diamonds</span></div>
        <button type="button" disabled={refilling} onClick={() => refill("full")} className="btn btn-theme w-full !min-h-14 !text-base flex items-center justify-between px-4"><span className="inline-flex items-center gap-2"><Gold size={22} />Refill 40 coins</span><span className="inline-flex items-center gap-1"><Gem size={20} />450</span></button>
        <button type="button" disabled={refilling} onClick={() => refill("small")} className="btn w-full !min-h-14 !text-base flex items-center justify-between px-4"><span className="inline-flex items-center gap-2"><Gold size={22} />Top up 20 coins</span><span className="inline-flex items-center gap-1"><Gem size={20} />300</span></button>
        {refillMsg && <p className="text-sm font-black text-bad-dark text-center" role="alert">{refillMsg} <Link href="/shop" className="underline text-info">Get diamonds</Link></p>}
        <button type="button" onClick={giveUp} className="w-full min-h-12 font-black text-bad-dark">Lose my progress</button>
      </div></div>)}
    <div className="flex-1 overflow-y-auto"><section className="max-w-2xl mx-auto px-4 py-5 space-y-5 select-none" aria-label="Practice quiz">
      <div className="text-xs font-black uppercase tracking-widest text-muted flex items-center gap-2">Question {Math.min(set.length, i + 1)} of {set.length} <span className="opacity-50">·</span> {good} correct{q.kind === "clinical" && <span className="sec-chip !bg-bad-soft !text-bad-dark">Clinical</span>}</div>
      <h2 id={`q-${q.id}`} className="text-2xl leading-snug">{q.stem}</h2>
      {q.image && <figure className="qfig"><img key={q.image} src={`/media/${q.image}`} alt="Diagram for this question." loading="eager" decoding="async" /></figure>}
      {x ? <XAnswer q={q} value={val} onChange={setVal} locked={!!fb} result={fb ? { correct: fb.correct, key: fb.key } : null} />
        : <div role="radiogroup" aria-labelledby={`q-${q.id}`} className={q.options.length === 2 && q.options.every((o) => o.text === "True" || o.text === "False") ? "grid grid-cols-2 gap-3" : "space-y-3"}>
        {q.options.map((o, oi) => { const on = chosen === o.id; const isRight = fb && fb.correct_option_id === o.id; const isWrong = fb && on && !fb.correct; return (
          <button type="button" role="radio" aria-checked={on} key={o.id} disabled={!!fb} onClick={() => setChosen(o.id)}
            className={`w-full text-left flex items-center gap-3 rounded-2xl border-2 border-b-4 p-4 font-bold ${fb ? "cursor-default" : "cursor-pointer active:translate-y-px"} ${isRight ? "opt-ok" : isWrong ? "opt-bad shake" : on ? "border-info bg-info-soft text-info-dark" : "border-line hover:bg-snow"}`}>
            <span className={`grid place-items-center size-7 rounded-lg border-2 text-xs font-black shrink-0 ${isRight ? "border-ok bg-ok text-white" : isWrong ? "border-bad bg-bad text-white" : on ? "border-info bg-info text-white" : "border-line text-muted"}`} aria-hidden>{isRight ? "✓" : isWrong ? "✗" : String.fromCharCode(65 + oi)}</span>
            <OptText t={o.text} /></button>); })}
      </div>}
    </section></div>
    {fb ? (<div className={`fb shrink-0 ${fb.correct ? "fb-ok" : "fb-bad"}`} role="status">
      <div className="max-w-2xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 relative">
        <FbMascot id={q.id} ok={fb.correct} />
        <div className="flex items-start gap-3">
          <span className={`grid place-items-center size-10 rounded-full text-white text-xl font-black shrink-0 ${fb.correct ? "bg-ok" : "bg-bad"}`} aria-hidden>{fb.correct ? "✓" : "✗"}</span>
          <div className="min-w-0"><div className="text-xl font-black">{fb.correct ? "Correct!" : timedOut ? "Time is up" : "Not quite"}</div>
            {!exam && !fb.correct && <div className="text-sm font-black">Right answer: {x ? xAnswerText(q, fb.key) : <AnsText t={q.options.find((o) => o.id === fb.correct_option_id)?.text} />}</div>}
            {!exam && fb.explanation && !fb.correct && <p className="text-sm font-bold mt-1 leading-snug">{fb.explanation}</p>}</div><span className="ml-auto flex items-center"><ShareQuestion stem={q.stem} answer={(x ? xAnswerText(q, fb.key) : (q.options.find((o) => o.id === fb.correct_option_id)?.text ?? ""))} /><FlagButton questionId={q.id} /></span></div>
        {!exam && fb.correct && fb.explanation && <ExplainAnswer stem={q.stem} answer={(x ? xAnswerText(q, fb.key) : (q.options.find((o) => o.id === fb.correct_option_id)?.text ?? ""))} explanation={fb.explanation} image={(q as { image?: string | null }).image} onContinue={next} />}
        <button data-enter type="button" className={`btn w-full !min-h-14 !text-base ${fb.correct ? "btn-ok" : "btn-bad"}`} onClick={next}>{i + 1 < set.length ? "Continue" : "Finish"}</button>
      </div></div>)
      : foot(<button data-enter type="button" className="btn btn-theme flex-1 !min-h-14 !text-base" disabled={!ready || busy} onClick={check}>{busy ? "Checking" : "Check"}</button>)}
  </>);
}
