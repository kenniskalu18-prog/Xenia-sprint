"use client";
import { NoteClipper } from "@/components/NoteClipper";
import { StudySound } from "@/components/StudySound";
import { cheerFor } from "@/lib/cheer";
import { FlagButton } from "@/components/FlagButton";
import { StreakTouch } from "@/components/StreakTouch";
import { FbMascot, Mascot, CHAR_NAMES } from "@/components/Mascot";
import { ShareQuestion, ExplainAnswer, RowCelebration, QuizRules } from "@/components/AnswerExtras";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { completeLessonAction, lessonPreviewAction, reportQuestionAction, quizStartAction, quizSetbackAction, quizHarderAction, quizAnswerAction, quizTimeoutAction, gradeXAction, quizFinishAction, type QuizState, type Answered } from "../../(app)/actions";
import { UnlockScene } from "@/components/UnlockScene";
import { sfx } from "@/lib/sfx";
import { prefOn } from "@/lib/prefs";
import { supabaseBrowser } from "@/lib/supabase/client";
import { stopSpeaking } from "@/lib/voice";
import { Bee } from "@/components/Bee";
import { LessonComplete, DayStreakScreen } from "@/components/LessonComplete";
import { Icon } from "@/components/Icons";
import { Md, Notice } from "@/components/ui";
import { Sections, type Sec } from "@/components/Sections";
import { Model3D } from "@/components/Model3D";
import { BadgeUnlock, type NewBadge } from "@/components/BadgeUnlock";
import { themeFor } from "@/lib/theme";
import { XAnswer, OptText, AnsText } from "@/components/XQuestion";
import { isX, keepOrder, xInit, xReady, xAnswerText, type XPayload } from "@/lib/xq";
import { Countdown } from "@/components/HeartsPill";

type Q = { id: string; stem: string; image?: string | null; kind?: string; qtype?: string; payload?: XPayload | null; time_limit?: number; model3d?: { key: string; focus?: string[] } | null; options: { id: string; text: string }[] };
type Result = { question_id: string; chosen: string | null; is_correct: boolean; correct_option_id: string; explanation: string };
type Out = { score: number; total: number; xp_awarded: number; results: Result[]; passed?: boolean; boss?: boolean; clinical?: boolean; unlocked?: { id: string; title: string } | null; xp_today?: number; xp_cap?: number; first_trial?: boolean; speed_xp?: number; streak_xp?: number };
type Props = { lessonId: string; title: string; body: string; objectives: string[]; sourceRef: string | null; isSample: boolean; backHref: string; courseSlug: string | null; questions: Q[]; alreadyDone: boolean; hearts: number; nextIn: number; sections?: Sec[]; sectionsDone?: string[]; lockedBy?: string | null; saved: QuizState | null; lessonNo?: number; lessonTotal?: number; firstTrial?: boolean; ticks?: Record<string, boolean>; cards?: { id: string; front: string; back: string; image?: string | null }[] };

const shuffle = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function LessonFlow({ lessonId, title, body, objectives, sourceRef, isSample, backHref, courseSlug, questions, alreadyDone, hearts, nextIn, sections, sectionsDone, lockedBy, saved, ticks, lessonNo, lessonTotal, cards, firstTrial = true }: Props) {
  const [outFold, setOutFold] = useState(false);
  const [lockFold, setLockFold] = useState(true); const [quizFold, setQuizFold] = useState(false); const [reviewMode, setReviewMode] = useState(false);
  useEffect(() => { try { setReviewMode(new URLSearchParams(window.location.search).get("review") === "1"); } catch { /* ignore */ } }, []);
  const [stage, setStage] = useState<"read" | "quiz" | "result" | "out" | "unlock">("read");
  const [out, setOut] = useState<Out | null>(null);
  const [claimed, setClaimed] = useState(false);
  const [dayStreak, setDayStreak] = useState<number | null>(null);
  const t0 = useRef(Date.now());
  const [xp, setXp] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState(false);
  const [reported, setReported] = useState<Record<string, boolean>>({});
  const [badges, setBadges] = useState<NewBadge[]>([]);
  const [hl, setHl] = useState(hearts);
  const [nx, setNx] = useState(nextIn);
  const [hit, setHit] = useState(false);
  const [checksLeft, setChecksLeft] = useState(0);
  const [peek, setPeek] = useState<{ thumb: string | null; text: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const [pending, start] = useTransition();
  const pool = useMemo(() => Object.fromEntries(questions.map((x) => [x.id, x])) as Record<string, Q>, [questions]);
  const hasQuiz = questions.length > 0;
  const [state, setState] = useState<QuizState | null>(saved);
  /* The page can come from a cached copy when the student returns (back button, app switch, offline page cache),
     so always ask the server for the real saved progress. That way the button says Continue with the right percentage. */
  useEffect(() => {
    if (stage !== "read") return;
    let off = false;
    const sync = async () => {
      const { data, error } = await supabaseBrowser().rpc("quiz_state", { p_lesson: lessonId });
      if (!off && !error) setState((data as QuizState | null) ?? null);
    };
    sync();
    const vis = () => { if (document.visibilityState === "visible") sync(); };
    window.addEventListener("pageshow", sync); document.addEventListener("visibilitychange", vis);
    return () => { off = true; window.removeEventListener("pageshow", sync); document.removeEventListener("visibilitychange", vis); };
  }, [stage, lessonId]);
  const [queue, setQueue] = useState<string[]>([]);
  const [opts, setOpts] = useState<Q["options"]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [fb, setFb] = useState<(Answered & { key?: unknown }) | null>(null);
  const [val, setVal] = useState<unknown>(null);
  const [left, setLeft] = useState(15);
  const [toast, setToast] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const expireRef = useRef<() => void>(() => {});
  /* Live streak: mirrors the server rule (5/10/20/40 in a row, small XP, doubled when every answer in the run was within half the time limit, never above 10). */
  const run = useRef({ n: 0, slow: 0 });
  const qStart = useRef(0);
  const [pop, setPop] = useState<{ xp: number; n: number; fast: boolean } | null>(null);
  const router = useRouter();
  const [streakN, setStreakN] = useState(0);
  const [rules, setRules] = useState(false);
  useEffect(() => { if (stage !== "quiz") return; const f = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; }; window.addEventListener("beforeunload", f); return () => window.removeEventListener("beforeunload", f); }, [stage]);
  const [cele, setCele] = useState<{ n: number; xp: number } | null>(null);
  const streakStep = (ok: boolean, q: { time_limit?: number }) => {
    const r = run.current;
    if (!ok) { r.n = 0; r.slow = 0; setStreakN(0); return; }
    r.n += 1; if (Date.now() - qStart.current > (q.time_limit ?? 15) * 500) r.slow += 1; setStreakN(r.n);
  };
  useEffect(() => { if (!pop) return; const t = setTimeout(() => setPop(null), 2600); return () => clearTimeout(t); }, [pop]);
  const violateRef = useRef<(why: string, msg: string) => void>(() => {});
  const busy = useRef(false);
  const cur = queue.length ? pool[queue[0]] : undefined;
  const [squeeze, setSqueeze] = useState(0); /* each Keep learning tap takes 3s off the next question, until a question is answered */
  const exitRef = useRef(false);
  const [extra, setExtra] = useState(0);   // Timer boost from the shop: more seconds on every question while it lasts
  useEffect(() => { supabaseBrowser().rpc("my_wallet").then((r) => { const t = (r.data as { timer_until?: string | null } | null)?.timer_until; if (t && new Date(t).getTime() > Date.now()) setExtra(10); }); }, []);
  const limit = Math.max(5, (cur?.time_limit ?? 15) + extra - 3 * squeeze);
  useEffect(() => { if (fb) setSqueeze(0); }, [fb]);
  useEffect(() => { if (cur) setVal(isX(cur) ? xInit(cur) : null); }, [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = state?.total ?? 0;
  const correctN = state?.correct ?? 0;
  const answeredN = state ? Object.keys(state.status).length : 0;
  const pct = total ? Math.round((correctN / total) * 100) : 0;
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4500); return () => clearTimeout(t); }, [toast]);
  /* Per-question countdown. It runs on a deadline, so a throttled background tab cannot stretch it. */
  const qid = stage === "quiz" && !fb ? cur?.id : undefined;
  useEffect(() => {
    if (!qid) return;
    let end = Date.now() + limit * 1000; qStart.current = Date.now(); setLeft(limit); let fired = false; let last = Date.now();
    const t = setInterval(() => { const now = Date.now(); if (exitRef.current) { end += now - last; qStart.current += now - last; last = now; return; } last = now; const r = Math.max(0, Math.ceil((end - now) / 1000)); setLeft(r); if (r <= 0 && !fired) { fired = true; clearInterval(t); expireRef.current(); } }, 200);
    return () => clearInterval(t);
  }, [qid, limit]);
  /* Integrity: screenshot keys, leaving the quiz screen, and copying. A web page cannot see another app capturing the
     screen, so leaving the page is the signal we can use for screen sharing and overlays. */
  useEffect(() => {
    if (stage !== "quiz") return;
    let blurT: ReturnType<typeof setTimeout> | undefined;
    const v = (why: string, msg: string) => violateRef.current(why, msg);
    const onKey = (e: KeyboardEvent) => {
      const k = e.key; const mod = e.metaKey || e.ctrlKey;
      if (k === "PrintScreen" || k === "Snapshot" || (e.metaKey && e.shiftKey && ["3", "4", "5", "s", "S"].includes(k)) || (e.ctrlKey && e.shiftKey && ["s", "S"].includes(k))) { e.preventDefault(); v("screenshot-key", "Screenshot detected."); }
      else if (mod && ["c", "C", "p", "P", "s", "S"].includes(k)) e.preventDefault();
    };
    const onVis = () => { if (document.visibilityState === "hidden") v("left-page", "You left the quiz screen."); };
    const onBlur = () => { blurT = setTimeout(() => { if (document.visibilityState === "hidden") v("left-page", "You left the quiz screen."); }, 400); };
    const onFocus = () => { if (blurT) clearTimeout(blurT); };
    const stop = (e: Event) => e.preventDefault();
    window.addEventListener("keydown", onKey); window.addEventListener("keyup", onKey);
    document.addEventListener("visibilitychange", onVis); window.addEventListener("blur", onBlur); window.addEventListener("focus", onFocus);
    document.addEventListener("copy", stop); document.addEventListener("cut", stop); document.addEventListener("contextmenu", stop);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onKey);
      document.removeEventListener("visibilitychange", onVis); window.removeEventListener("blur", onBlur); window.removeEventListener("focus", onFocus);
      document.removeEventListener("copy", stop); document.removeEventListener("cut", stop); document.removeEventListener("contextmenu", stop); if (blurT) clearTimeout(blurT); };
  }, [stage]);
  useEffect(() => { const id = out?.unlocked?.id; if (!id) return; lessonPreviewAction(id).then((r) => { if ("text" in r) setPeek({ thumb: r.thumb ?? null, text: r.text ?? "" }); }).catch(() => {}); }, [out?.unlocked?.id]);
  const progress = stage === "result" || stage === "unlock" ? 100 : pct;

  const buildQueue = (st: QuizState) => [...st.qids.filter((id) => !st.status[id] && pool[id]), ...st.qids.filter((id) => st.status[id] === "bad" && pool[id])];
  const finish = () => start(async () => {
    setError(null);
    const r = await quizFinishAction(lessonId);
    if (r.error) { setError(r.error); setStage("read"); return; }
    setOut(r.data as Out); setState(null); setStage("result"); sfx.finish(); setReview(false); setBadges(r.badges ?? []);
    if ((r.badges ?? []).length) setTimeout(() => sfx.badge(), 900);
  });
  /** Start the quiz, or pick up where the student stopped. fresh = discard saved progress and draw a new set. */
  const pre = useRef<ReturnType<typeof quizStartAction> | null>(null);
  const begin = (fresh: boolean) => start(async () => {
    setError(null);
    const pf = !fresh ? pre.current : null; pre.current = null;
    const r = await (pf ?? quizStartAction(lessonId, fresh));
    if (r.error || !r.state) { const m = r.error ?? "Could not start the quiz."; setError(m); setToast(/no quiz/i.test(m) ? "This lesson has no quiz questions yet." : m); return; }
    t0.current = Date.now(); setClaimed(false);
    setState(r.state); setOut(null); setFb(null); setChosen(null); setReview(false);
    const qu = buildQueue(r.state);
    if (!qu.length) { finish(); return; }
    setQueue(qu); setOpts(keepOrder(pool[qu[0]].options) ? pool[qu[0]].options : shuffle(pool[qu[0]].options));
    setStage(hl <= 0 ? "out" : "quiz"); window.scrollTo({ top: 0 });
  });
  // Draw the quiz in the background as soon as the checks are ticked, so Start opens at once.
  useEffect(() => { if (stage === "read" && checksLeft === 0 && !pre.current) pre.current = quizStartAction(lessonId, false); }, [stage, checksLeft, lessonId]);
  const next = () => {
    if (!cur || !fb) return;
    if (false) setCele({ n: streakN, xp: Number((fb as { streak_xp?: number }).streak_xp ?? 0) });
    let rest = queue.slice(1);
    if (!fb.correct) rest = [...rest, cur.id];
    setFb(null); setChosen(null); setTimedOut(false); setQueue(rest);
    if (hl <= 0) { setStage("out"); return; }
    if (!rest.length) { finish(); return; }
    setOpts(keepOrder(pool[rest[0]].options) ? pool[rest[0]].options : shuffle(pool[rest[0]].options));
  };
  const [confirmOver, setConfirmOver] = useState(false);
  const [overMs, setOverMs] = useState(0);
  const OVER_WAIT = 5000;
  useEffect(() => {
    if (!confirmOver) { setOverMs(0); return; }
    const t0 = Date.now(); const t = setInterval(() => { const e = Date.now() - t0; setOverMs(Math.min(OVER_WAIT, e)); if (e >= OVER_WAIT) clearInterval(t); }, 100);
    return () => clearInterval(t);
  }, [confirmOver]);
  const startOver = () => setConfirmOver(true);
  const overModal = confirmOver ? (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-4" role="alertdialog" aria-modal="true" aria-labelledby="over-t">
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 space-y-4 shadow-xl">
        <h2 id="over-t" className="text-2xl text-bad-dark">Restart this quiz?</h2>
        <p className="font-bold text-muted text-sm">Your saved progress ({pct}% complete) will be deleted and you will get a fresh set of questions. This cannot be undone.</p>
        <div className="h-3 rounded-full bg-line overflow-hidden" role="progressbar" aria-label="Wait before you can confirm" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((overMs / OVER_WAIT) * 100)}><div className="h-full rounded-full bg-bad" style={{ width: `${(overMs / OVER_WAIT) * 100}%`, transition: "width .1s linear" }} /></div>
        <p className="text-xs font-black text-muted text-center">{overMs < OVER_WAIT ? `You can confirm in ${Math.ceil((OVER_WAIT - overMs) / 1000)}s` : "You can confirm now"}</p>
        <button type="button" className="btn btn-theme w-full !min-h-14" onClick={() => setConfirmOver(false)}>Keep my progress</button>
        <button type="button" className="btn btn-bad w-full !min-h-12" disabled={overMs < OVER_WAIT || pending} onClick={() => { setConfirmOver(false); begin(true); }}>Yes, restart</button>
      </div></div>) : null;
  /* Leaving the quiz screen closes it at once. Answers are saved as they are given, so progress is kept, and the
     question that was on screen is swapped for another one from the pool when the learner comes back. */
  const applyState = (st: QuizState | null | undefined) => {
    setFb(null); setChosen(null); setTimedOut(false); setQueue([]); pre.current = null;
    setState(st ?? null); setStage("read"); window.scrollTo({ top: 0 });
  };
  const leaveKey = `xs-left:${lessonId}`;
  const quizSince = useRef(0);
  useEffect(() => { if (stage === "quiz") quizSince.current = Date.now(); }, [stage]);
  violateRef.current = (_why, _msg) => {
    if (stage !== "quiz") return;
    if (Date.now() - quizSince.current < 4000) return; // never penalise the moment the quiz opens (iOS reports a blur when the rules sheet closes)
    try { localStorage.setItem(leaveKey, String(Date.now())); } catch {}
    setToast("You left the quiz, so you were moved back 10 questions.");
    quizSetbackAction(lessonId, "left-page").then((r) => { if (!r.error) { try { localStorage.removeItem(leaveKey); } catch {} applyState(r.state); } });
    setFb(null); setChosen(null); setQueue([]); setStage("read"); window.scrollTo({ top: 0 });
  };
  /* If the app was closed before the penalty reached the server, apply it on the next visit. */
  useEffect(() => {
    let f: string | null = null; try { f = localStorage.getItem(leaveKey); } catch {}
    if (!f) return;
    quizSetbackAction(lessonId, "left-app").then((r) => { try { localStorage.removeItem(leaveKey); } catch {} if (!r.error && r.state) { setState(r.state); setToast("You left the quiz last time, so you were moved back 10 questions."); } });
  }, [leaveKey, lessonId]);
  const [exitSheet, setExitSheet] = useState(false);
  exitRef.current = exitSheet;
  const keepLearning = () => {
    setExitSheet(false);
    if (!cur) return;
    quizHarderAction(lessonId, cur.id).then((r) => {
      if (r.error || !r.state) return;
      setState(r.state);
      const qu = buildQueue(r.state);
      if (!qu.length) return;
      setSqueeze((n) => n + 1); setQueue(qu); setFb(null); setChosen(null); setTimedOut(false);
      setOpts(keepOrder(pool[qu[0]].options) ? pool[qu[0]].options : shuffle(pool[qu[0]].options));
      setToast("Harder question, and less time for it.");
    });
  };
  const quitQuiz = () => {
    setExitSheet(false);
    try { localStorage.removeItem(leaveKey); } catch {}
    quizSetbackAction(lessonId, "quit").finally(() => router.push(backHref));
  };
  const exitUi = exitSheet ? (
    <div className="fixed inset-0 z-[90] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Leave quiz" style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setExitSheet(false)}>
      <div className="mx-auto w-full max-w-2xl rounded-t-3xl bg-paper px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-4"><Bee pose="encourage" size={96} /><div><div className="text-xl font-black">Wait, do not leave now</div><p className="text-sm font-bold text-muted mt-1">If you leave now you will be moved back 10 questions, and the next ones will be harder.</p></div></div>
        <button type="button" className="btn btn-theme w-full !min-h-14" onClick={keepLearning}>Keep learning</button>
        <button type="button" className="w-full rounded-xl border-2 border-line py-3 font-black text-bad-dark" onClick={quitQuiz}>Quit</button>
      </div></div>) : null;
  const complete = () => start(async () => {
    const r = await completeLessonAction(lessonId);
    if (r.error) setError(r.error); else { setXp((r.data as { xp_awarded: number }).xp_awarded); setStage("result"); setBadges(r.badges ?? []); }
  });

  const bar = (<>
    {exitUi}
    {toast && <div role="alert" className="fixed inset-x-0 bottom-28 z-50 flex justify-center px-6 pointer-events-none"><div className="rounded-2xl bg-black/60 backdrop-blur-sm text-white text-sm font-black text-center px-5 py-3 max-w-sm">{toast}</div></div>}
    <header className="sticky top-0 z-10 bg-paper border-b-2 border-line" >
      <div className="max-w-2xl mx-auto flex items-center gap-4 px-4 h-16">
        {stage === "quiz" ? <button type="button" aria-label="Leave lesson" className="text-[#afafaf] hover:text-ink" onClick={() => setExitSheet(true)}><Icon name="close" size={28} /></button> : <Link href={backHref} aria-label="Leave lesson" className="text-[#afafaf] hover:text-ink"><Icon name="close" size={28} /></Link>}
        <div role="progressbar" aria-label="Lesson progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} className="flex-1 h-4 rounded-full bg-line overflow-hidden">
          <div className="h-full rounded-full bar-theme transition-all duration-300 relative" style={{ width: `${progress}%` }}><span className="absolute inset-x-2 top-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,.35)" }} /></div></div>
        {lessonNo && lessonTotal ? <span className="lesson-no" aria-label={`Lesson ${lessonNo} of ${lessonTotal}`}>Lesson {lessonNo}<span className="of"> of {lessonTotal}</span></span> : null}
        <StudySound />
        <span className={`hearts-pill text-lg ${hit ? "shake" : ""}`} aria-label={`${hl} hearts left`}><Icon name="heart" size={28} />{hl}</span>
      </div>
      {stage === "quiz" && cur && (<div className="max-w-2xl mx-auto flex items-center gap-3 px-4 pb-3 h-8" role="timer" aria-label={fb ? "Answered" : `${left} seconds left`}>
        <div className="flex-1 h-2.5 rounded-full bg-line overflow-hidden"><div className={`h-full rounded-full ${left <= 5 && !fb ? "bg-bad" : "bar-theme"}`} style={{ width: fb ? "0%" : `${Math.max(0, (left / limit) * 100)}%`, transition: "width .25s linear" }} /></div>
        <span className={`rounded-full px-2.5 py-0.5 text-sm font-black tabular-nums min-w-[3.4rem] text-center ${left <= 5 && !fb ? "bg-bad-soft text-bad-dark" : "bg-snow text-muted"}`}>{fb ? "Done" : `${left}s`}</span></div>)}
    </header></>);
  const footer = (children: React.ReactNode, tone = "") => (
    <div className={`fixed bottom-0 inset-x-0 z-20 border-t-2 border-line bg-paper ${tone}`}><div className="max-w-2xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex gap-3 items-center">{children}</div></div>);

  /* ---------- READ ---------- */
  if (stage === "read") return (<div className="themed" style={themeFor(courseSlug)}>
    {bar}
    <NoteClipper source={title} />
    <div data-clip className="max-w-2xl mx-auto px-4 pt-5 pb-32 space-y-4">
      <div className="flex items-center gap-3"><Bee pose="study" size={84} /><div><div className="text-xs font-black uppercase tracking-widest text-muted">Lesson</div><h1 className="text-2xl leading-tight">{title}</h1></div></div>
      {isSample && <Notice>Sample content: unverified demonstration material, not official CCMAS teaching.</Notice>}
      {objectives.length > 0 && <div className="rounded-2xl bg-info-soft p-4"><div className="font-black text-info-dark mb-1">You will learn</div><ul className="list-disc pl-5 text-sm font-bold space-y-0.5">{objectives.map((o) => <li key={o}>{o}</li>)}</ul></div>}
      {sections && sections.length > 0 ? <Sections lessonId={lessonId} sections={sections} done={sectionsDone ?? []} ticks={ticks} cards={cards} onChecks={setChecksLeft} /> : <Md text={body} />}
      {sourceRef && !/AI-written/i.test(sourceRef) && <p className="text-xs text-muted">Source: {sourceRef}</p>}
      {error && <Notice kind="bad">{/foreign key|violates|constraint/i.test(error) ? "Something went wrong saving your quiz. Please press Continue again." : error}</Notice>}
    </div>
    {footer(lockedBy ? <div className="w-full text-center space-y-2"><button type="button" onClick={() => setLockFold((v) => !v)} aria-expanded={!lockFold} aria-label={lockFold ? "Show the locked quiz message" : "Hide the locked quiz message to read the notes"} className="w-full font-black flex items-center justify-center gap-2"><Icon name="lock" size={20} />Quiz locked<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: lockFold ? "rotate(180deg)" : undefined }}><path d="m6 9 6 6 6-6" /></svg></button>{!lockFold && <><p className="text-sm text-muted font-semibold">You can read these notes now. Finish “{lockedBy}” first to unlock this quiz.</p><Link href={backHref} className="btn w-full !min-h-12">Back to the map</Link></>}</div>
      : hasQuiz && hl <= 0 ? <div className="w-full text-center"><div className="font-black text-bad flex items-center justify-center gap-2"><Icon name="heart" size={22} />Out of hearts</div><p className="text-sm text-muted font-semibold">{answeredN > 0 ? `Your quiz is saved at ${pct}%. ` : ""}You can keep reading. A heart is back in about {Math.max(1, Math.ceil(nx / 60))} min.</p><Link href="/practice" className="btn btn-theme w-full !min-h-12 mt-2">Practice to earn a heart</Link></div>
      : hasQuiz && alreadyDone && reviewMode ? <div className="w-full space-y-1.5"><Link href={`/lesson/${lessonId}/replay?m=review`} className="btn btn-theme w-full !min-h-14 !text-base">Review quiz · +5 XP</Link></div>
      : hasQuiz ? <div className="w-full space-y-1.5">
        <button type="button" onClick={() => setQuizFold((v) => !v)} aria-expanded={!quizFold} aria-label={quizFold ? "Show the quiz buttons" : "Hide the quiz buttons to read the notes"} className="mx-auto grid place-items-center h-6 w-16 text-muted"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: quizFold ? "rotate(180deg)" : undefined }}><path d="m6 9 6 6 6-6" /></svg></button>
        {!quizFold && <>
        {rules && <QuizRules onClose={() => setRules(false)} onGo={() => { setRules(false); begin(false); }} />}
        {checksLeft > 0 && <button type="button" className="btn w-full !min-h-14 !text-base" onClick={() => { const el = document.getElementById("check-yourself"); el?.scrollIntoView({ behavior: "auto", block: "start" }); (el?.querySelector('input[type="checkbox"]:not(:checked)') as HTMLInputElement | null)?.focus({ preventScroll: true }); }}>Go to “Check yourself” and tick every box · {checksLeft} left</button>}
        {checksLeft === 0 && <button className="btn btn-theme w-full !min-h-14 !text-base relative overflow-hidden" disabled={pending} onClick={() => setRules(true)}>
          {answeredN > 0 && <span className="absolute inset-y-0 left-0 bg-black/20 transition-all" style={{ width: `${pct}%` }} aria-hidden />}
          <span className="relative">{pending ? "Loading…" : answeredN > 0 ? `Continue quiz · ${pct}% complete` : alreadyDone ? "Retake quiz" : "Start quiz"}</span></button>}
        {answeredN > 0 && <button type="button" className="w-full rounded-xl border-2 border-bad/40 py-2 text-sm font-black text-bad-dark" onClick={startOver}>Restart quiz</button>}</>}{overModal}</div>
      : <button className="btn btn-theme w-full !min-h-14 !text-base" disabled={pending} onClick={complete}>{pending ? "Saving…" : alreadyDone ? "Done (no extra XP)" : "Complete lesson"}</button>)}
  </div>);

  /* ---------- QUIZ ---------- */
  if (stage === "quiz" && cur) {
    const q = cur;
    const x = isX(q);
    const ready = x ? xReady(q, val) : !!chosen;
    const doCheck = async () => {
      if (!ready || checking) return;
      setChecking(true); stopSpeaking();
      let pick = chosen; let key: unknown;
      if (x) { const g = await gradeXAction(q.id, val); if (!g) { setChecking(false); setError("Could not check that answer."); return; } pick = g.option; key = g.key; }
      const r = await quizAnswerAction(lessonId, q.id, pick!);
      setChecking(false);
      if (r.outOfHearts) { window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: 0 } })); setHl(0); setStage("out"); return; }
      if (!r.data) { setError(r.error ?? "Could not check that answer."); return; }
      setError(null); setFb({ ...r.data, key }); setState(r.data.state); streakStep(r.data.correct, q);
      if (firstTrial && (r.data.xp ?? 0) > 0) { setPop({ xp: r.data.xp ?? 0, n: run.current.n, fast: false, streak: (r.data.streak_xp ?? 0) > 0 } as never); router.refresh(); }
      if (r.data.correct) sfx.correct(); else { sfx.wrong(); if (r.data.hearts != null) { setHl(r.data.hearts); setNx(r.data.next_in ?? 0); window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: r.data.hearts, nextIn: r.data.next_in } })); } setHit(true); setTimeout(() => setHit(false), 500); }
    };
    const doTimeout = async () => {
      if (checking) return;
      setChecking(true); stopSpeaking();
      const r = await quizTimeoutAction(lessonId, q.id);
      setChecking(false);
      if (r.outOfHearts) { window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: 0 } })); setHl(0); setStage("out"); return; }
      if (!r.data) { setError(r.error ?? "Could not record that."); return; }
      let key: unknown; if (x) { const g = await gradeXAction(q.id, xInit(q)); key = g?.key; }
      setError(null); setTimedOut(true); setFb({ ...r.data, key }); setState(r.data.state); streakStep(false, q); sfx.wrong();
      if (r.data.hearts != null) { setHl(r.data.hearts); setNx(r.data.next_in ?? 0); window.dispatchEvent(new CustomEvent("xs-hearts", { detail: { hearts: r.data.hearts, nextIn: r.data.next_in } })); } setHit(true); setTimeout(() => setHit(false), 500);
    };
    expireRef.current = () => { if (fb || checking) return; if (ready) doCheck(); else doTimeout(); };
    const again = state?.status[q.id] === "bad" && !fb;
    const urgent = left <= 5;
    return (<div className="themed" style={themeFor(courseSlug)}><StreakTouch />
      {bar}
      {cele && <RowCelebration n={cele.n} xp={cele.xp} onDone={() => setCele(null)} />}
      {pop && <div style={{ top: "calc(env(safe-area-inset-top, 0px) + 5rem)" }} className="fixed inset-x-0 z-30 flex justify-center pointer-events-none" role="status" aria-live="polite"><div className="xp-pop rounded-2xl border-2 border-gold bg-gold-soft text-gold-deep px-5 py-3 shadow-lg text-center"><div className="text-3xl font-black flex items-center justify-center gap-1"><Icon name="bolt" size={28} />+{pop.xp} XP</div><div className="text-xs font-black uppercase tracking-widest">{[5, 10, 20, 40].includes(pop.n) ? `${pop.n} in a row bonus` : "In a row bonus"}</div></div></div>}
      <section className="max-w-2xl mx-auto px-4 pt-6 pb-56 space-y-5 select-none" style={{ WebkitUserSelect: "none", WebkitTouchCallout: "none" }} aria-label="Practice quiz">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-black uppercase tracking-widest text-muted flex items-center gap-2">{total > 0 && <>Question {Math.min(total, Math.max(1, correctN + (fb && !fb.correct ? 1 : fb ? 0 : 1)))} of {total} <span className="opacity-50">·</span> </>}{correctN} correct{q.kind === "clinical" && <span className="sec-chip !bg-bad-soft !text-bad-dark">Clinical</span>}{again && <span className="sec-chip !bg-gold-soft !text-gold-deep">Try again</span>}</div>
        </div>
        {(() => { const h = [...q.id].reduce((a, c) => a + c.charCodeAt(0), 0); return h % 4 === 0 ? (
          <div className="flex items-center gap-3"><Mascot name={CHAR_NAMES[h % CHAR_NAMES.length]} size={72} label="" /><h2 id={`q-${q.id}`} className="text-2xl leading-snug flex-1">{q.stem}</h2></div>
        ) : <h2 id={`q-${q.id}`} className="text-2xl leading-snug">{q.stem}</h2>; })()}
        {q.model3d && <Model3D key={q.id} modelKey={q.model3d.key} focus={q.model3d.focus} />}
        {q.image && <figure className="qfig"><img key={q.image} src={`/media/${q.image}`} alt="Diagram for this question." loading="eager" decoding="async" /></figure>}
        {x ? <XAnswer q={q} value={val} onChange={setVal} locked={!!fb} result={fb ? { correct: fb.correct, key: fb.key } : null} /> : <div role="radiogroup" aria-labelledby={`q-${q.id}`} className={opts.length === 2 && opts.every((o) => o.text === "True" || o.text === "False") ? "grid grid-cols-2 gap-3" : "space-y-3"}>
          {opts.map((o, oi) => { const on = chosen === o.id; const isRight = fb && fb.correct_option_id === o.id; const isWrong = fb && on && !fb.correct; return (
            <label key={o.id} className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 p-4 font-bold ${fb ? "cursor-default" : "cursor-pointer active:translate-y-px"} ${isRight ? "opt-ok" : isWrong ? "opt-bad shake" : on ? "border-info bg-info-soft text-info-dark" : "border-line hover:bg-snow"}`}>
              <input type="radio" name={q.id} className="sr-only" checked={on} disabled={!!fb} onChange={() => setChosen(o.id)} />
              <span className={`grid place-items-center size-7 rounded-lg border-2 text-xs font-black ${isRight ? "border-ok bg-ok text-white" : isWrong ? "border-bad bg-bad text-white" : on ? "border-info bg-info text-white" : "border-line text-muted"}`} aria-hidden>{isRight ? "✓" : isWrong ? "✗" : String.fromCharCode(65 + oi)}</span>
              <OptText t={o.text} /></label>); })}
        </div>}
        {error && <Notice kind="bad">{error}</Notice>}
      </section>
      {fb ? (
        <div className={`fb fixed bottom-0 inset-x-0 z-20 ${fb.correct ? "fb-ok" : "fb-bad"}`} role="status">
          <div className="max-w-2xl mx-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 relative">
            <FbMascot id={q.id} ok={fb.correct} />
            <div className="flex items-start gap-3">
              <span className={`grid place-items-center size-10 rounded-full text-white text-xl font-black shrink-0 ${fb.correct ? "bg-ok" : "bg-bad"}`} aria-hidden>{fb.correct ? "✓" : "✗"}</span>
              <div className="min-w-0"><div className="text-xl font-black">{fb.correct ? (prefOn("xs-cheer") ? cheerFor(q.id, queue.length) : "Correct") : timedOut ? "Time is up" : "Not quite"}</div>
                {!fb.correct && <div className="text-sm font-black">Right answer: {x ? xAnswerText(q, fb.key) : <AnsText t={q.options.find((o) => o.id === fb.correct_option_id)?.text} />}</div>}
                {!fb.correct && hl > 0 && <div className="text-xs font-bold mt-0.5">You will see this question again before the end.</div>}
                {!fb.correct && hl <= 0 && <div className="text-xs font-bold mt-0.5">Out of hearts. Your progress is saved, so you can pick up where you stopped.</div>}
                {fb.explanation && !fb.correct && <p className="text-sm font-bold mt-1 leading-snug max-h-40 overflow-y-auto whitespace-pre-line">{fb.explanation}</p>}</div>
              <span className="ml-auto flex items-center"><ShareQuestion stem={q.stem} answer={(x ? xAnswerText(q, fb.key) : (q.options.find((o) => o.id === fb.correct_option_id)?.text ?? ""))} /><FlagButton questionId={q.id} /></span>
            </div>
            {fb.correct && fb.explanation && <ExplainAnswer stem={q.stem} answer={(x ? xAnswerText(q, fb.key) : (q.options.find((o) => o.id === fb.correct_option_id)?.text ?? ""))} explanation={fb.explanation} image={q.image} onContinue={next} />}
            <button data-enter className={`btn w-full !min-h-14 !text-base ${fb.correct ? "btn-ok" : "btn-bad"}`} disabled={pending} onClick={next}>{pending ? "Finishing…" : !fb.correct && hl <= 0 ? "Continue" : queue.length > 1 || !fb.correct ? "Continue" : "Finish"}</button>
          </div>
        </div>)
        : footer(<button data-enter className="btn btn-theme flex-1 !min-h-14 !text-base" disabled={!ready || checking} onClick={doCheck}>{checking ? "Checking" : "Check"}</button>)}
    </div>);
  }

  /* ---------- OUT OF HEARTS ---------- */
  if (stage === "out") return (<div className="themed" style={themeFor(courseSlug)}>
    {bar}
    <div className="max-w-md mx-auto px-4 pb-40 text-center space-y-4 pt-6">
      <Bee pose="encourage" size={150} />
      <h1 className="text-3xl">Out of hearts</h1>
      <div className="flex justify-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="heart-slot empty"><Icon name="heart" size={30} /></span>)}</div>
      <p className="font-bold text-muted">Next heart in <b className="text-ink"><Countdown secs={nx} /></b>. You get one back every 20 minutes, up to 5.</p>
      <p className="text-sm font-black text-ok-dark">Your quiz is saved at {pct}% {state?.setback && state.setback.moved > 0 ? `(sent back ${state.setback.moved} question${state.setback.moved === 1 ? "" : "s"} because your hearts ran out, from ${state.setback.from_pct}%)` : ""}. Come back and continue where you stopped.</p>
      <p className="text-sm font-semibold text-muted">Want one now? Practice: get 7 of 10 right, 10 seconds each, with no hearts lost, to earn a heart. Or read the lesson again while you wait.</p>
    </div>
    <div className="fixed bottom-0 inset-x-0 z-20 border-t-2 border-line bg-paper">
      <button type="button" onClick={() => setOutFold((v) => !v)} aria-expanded={!outFold} aria-label={outFold ? "Show the buttons" : "Push the buttons down"} className="mx-auto flex h-8 w-16 items-center justify-center text-muted">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: outFold ? "rotate(180deg)" : undefined, transition: "transform .2s" }}><path d="m6 9 6 6 6-6" /></svg></button>
      {!outFold && <div className="max-w-2xl mx-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex gap-3 items-center"><Link href="/practice" className="btn btn-theme flex-1 !min-h-14">Practice for a heart</Link><button className="btn flex-1 !min-h-14" onClick={() => { setStage("read"); window.scrollTo({ top: 0 }); }}>Read lesson</button></div>}
      {outFold && <div style={{ height: "max(.25rem, env(safe-area-inset-bottom))" }} />}
    </div>
  </div>);

  /* ---------- UNLOCK ---------- */
  if (stage === "unlock" && out?.unlocked) return <UnlockScene title={out.unlocked.title} href={`/lesson/${out.unlocked.id}`} backHref={backHref} image={peek?.thumb} text={peek?.text} label={lessonNo && lessonTotal ? `Lesson ${lessonNo + 1} of ${lessonTotal}` : undefined} />;

  /* ---------- RESULT ---------- */
  const perfect = out && out.score === out.total;
  const bossLost = out?.passed === false;
  const bossWon = (!!out?.boss || !!out?.clinical) && out?.passed !== false;
  const gained = out ? out.xp_awarded : xp ?? 0;
  const accPct = out ? Math.round((out.score / out.total) * 100) : 100;
  const claim = async () => {
    setClaimed(true); router.refresh();
    try {
      const day = new Date().toLocaleDateString("en-CA");
      const { data } = await supabaseBrowser().rpc("my_stats");
      const n = Number((data as { current_streak?: number } | null)?.current_streak ?? 0);
      const seen = localStorage.getItem("xs-streak-seen");
      if (n > 0 && prefOn("xs-events") && !(seen ?? "").startsWith(day)) { localStorage.setItem("xs-streak-seen", `${day}:${n}`); setDayStreak(n); }
    } catch { /* streak screen is optional */ }
  };
  return (<div className="themed" style={themeFor(courseSlug)}>
    {!claimed && !bossLost && prefOn("xs-events") && <LessonComplete title={bossWon ? "Boss defeated!" : perfect ? "Perfect score!" : "Lesson complete!"} pose={perfect || !out ? "congrats" : "celebrate"} xp={gained} accuracy={accPct} seconds={Math.max(1, Math.round((Date.now() - t0.current) / 1000))} course={(courseSlug ?? title).replace(/-/g, " ")} onClaim={claim} />}
    {dayStreak != null && <DayStreakScreen streak={dayStreak} onDone={() => setDayStreak(null)} />}
    {badges.length > 0 && <BadgeUnlock badges={badges} onDone={() => setBadges([])} />}
    {bar}
    <div className="max-w-2xl mx-auto px-4 pb-36 space-y-5">
      <div className="text-center space-y-3 pop" role="status">
        <Bee pose={!out ? "congrats" : perfect ? "congrats" : out.score / out.total >= 0.5 ? "celebrate" : "encourage"} size={170} />
        <h1 className="text-3xl">{out?.clinical ? (bossLost ? "Clinical level not cleared" : "Clinical level cleared!") : bossLost ? (out?.boss ? "Boss still standing!" : "Not passed yet") : bossWon ? "Boss defeated!" : !out ? "Lesson complete!" : perfect ? "Perfect score!" : out.score / out.total >= 0.5 ? "Nice work!" : "Keep going!"}</h1>
        {out && <p className="text-muted font-bold">{out.score}/{out.total} correct first time · 70% needed to pass</p>}
        {bossLost && <p className="text-sm font-bold text-bad-dark">{out?.boss || out?.clinical ? "Revise the last five lessons and try again. " : "Read the lesson again and try again. "}You need 70% to unlock what comes next.</p>}
        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="rounded-2xl border-2 border-gold bg-gold-soft p-3"><div className="text-[11px] font-black uppercase tracking-widest text-gold-deep">XP earned</div><div className="text-2xl font-black flex items-center justify-center gap-1 text-gold-deep"><Icon name="bolt" size={24} />{gained}</div></div>
          <div className="rounded-2xl border-2 border-ok bg-ok-soft p-3"><div className="text-[11px] font-black uppercase tracking-widest text-ok-dark">Accuracy</div><div className="text-2xl font-black text-ok-dark">{out ? Math.round((out.score / out.total) * 100) : 100}%</div></div>
        </div>
        {out && <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto text-center">
          <div className="rounded-xl border-2 border-line bg-white p-2"><div className="text-xl font-black text-ok-dark">{out.score}</div><div className="text-[11px] font-black uppercase tracking-wide text-muted">Right first time</div></div>
          <div className="rounded-xl border-2 border-line bg-white p-2"><div className="text-xl font-black text-bad-dark">{out.total - out.score}</div><div className="text-[11px] font-black uppercase tracking-wide text-muted">Missed first time</div></div>
          <div className="rounded-xl border-2 border-line bg-white p-2"><div className="text-xl font-black">{out.total}</div><div className="text-[11px] font-black uppercase tracking-wide text-muted">Questions</div></div></div>}
        {hl < 5 && <p className="text-sm font-black text-bad flex items-center justify-center gap-1"><Icon name="heart" size={18} />{hl} {hl === 1 ? "heart" : "hearts"} left. One comes back every 20 minutes.</p>}
        {out?.xp_cap ? (out.xp_today ?? 0) >= out.xp_cap && <p className="text-xs text-gold-deep font-black">You reached today&apos;s {out.xp_cap} XP limit. It resets tomorrow, so keep learning and the XP will count again then.</p> : null}
        {out && out.first_trial === false && <p className="text-xs text-muted font-semibold">XP is only earned on your first attempt at a quiz, so retakes do not add more.</p>}
        {out && out.first_trial !== false && ((out.speed_xp ?? 0) > 0 || (out.streak_xp ?? 0) > 0) && <p className="text-xs text-gold-deep font-black">Includes {(out.speed_xp ?? 0) + (out.streak_xp ?? 0)} XP for speed and streaks.</p>}
        {out && out.first_trial !== false && (out.speed_xp ?? 0) === 0 && (out.streak_xp ?? 0) === 0 && gained === 0 && !(out?.xp_cap && (out.xp_today ?? 0) >= out.xp_cap) && <p className="text-xs text-muted font-semibold">No XP this time. Answer correctly and quickly on your first try to earn it.</p>}
      </div>
      {out && <>
        <button type="button" className="btn w-full" onClick={() => { setStage("read"); setOut(null); window.scrollTo({ top: 0 }); }}>Read the lesson again</button>
        <button className="btn w-full" aria-expanded={review} onClick={() => setReview((v) => !v)}>{review ? "Hide answers" : "Review answers"}</button>
        {review && <div className="space-y-3">{out.results.map((r0, qi) => {
          const qq = pool[r0.question_id]; const r = r0; if (!qq) return null;
          return (<div key={qq.id} role="group" aria-labelledby={`r-${qq.id}`} className={`rounded-2xl border-2 p-4 space-y-2 ${r?.is_correct ? "border-ok bg-ok-soft/50" : "border-bad bg-bad-soft/50"}`}>
            <p id={`r-${qq.id}`} className="font-black"><span className="text-muted">Q{qi + 1}.</span> {qq.stem}</p>
            {qq.image && <img src={`/media/${qq.image}`} alt="Question diagram" loading="lazy" className="rounded-xl border-2 border-line w-full" />}
            {r && qq.options.map((o) => { const correct = r.correct_option_id === o.id, mine = r.chosen === o.id;
              return <div key={o.id} className={`rounded-xl px-3 py-2 text-sm font-bold ${correct ? "bg-ok-soft text-ok-dark" : mine ? "bg-bad-soft text-bad-dark" : "text-muted"}`}>{o.text}{correct && "  ✓ Correct"}{mine && !correct && "  ✗ Your answer"}</div>; })}
            {r && <div className="text-sm"><b>{r.is_correct ? "Correct. " : r.chosen ? "Not quite. " : "Unanswered. "}</b>{r.explanation}
              <div className="mt-2"><button type="button" className="underline text-xs font-bold" disabled={reported[qq.id]} onClick={async () => {
                const reason = window.prompt("What looks wrong or confusing about this question?"); if (!reason || reason.trim().length < 3) return;
                const x = await reportQuestionAction(qq.id, reason); if (x.ok) setReported((p) => ({ ...p, [qq.id]: true }));
              }}>{reported[qq.id] ? "Reported, thank you" : "Flag this question"}</button></div></div>}
          </div>); })}</div>}
      </>}
      {error && <Notice kind="bad">{/foreign key|violates|constraint/i.test(error) ? "Something went wrong saving your quiz. Please press Continue again." : error}</Notice>}
    </div>
    {footer(<>
      {out && <button className="btn" onClick={() => begin(true)} disabled={hl <= 0 || pending} title={hl <= 0 ? "Out of hearts" : undefined}>{hl <= 0 ? "Out of hearts" : "Try again"}</button>}
      {out && hl <= 0 && <Link href="/practice" className="btn btn-theme">Practice for a heart</Link>}
      {out?.passed !== false && out?.unlocked ? <button className="btn btn-theme flex-1 !min-h-14 !text-base" onClick={() => setStage("unlock")}>Continue</button> : <Link href={backHref} className="btn btn-theme flex-1 !min-h-14 !text-base">Continue</Link>}</>)}
  </div>);
}
