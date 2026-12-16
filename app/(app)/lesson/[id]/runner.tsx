"use client";
import { useState, useTransition } from "react";
import { submitQuizAction, completeLessonAction, reportQuestionAction } from "../../actions";
import { Bee } from "@/components/Bee";
import { Notice } from "@/components/ui";

type Q = { id: string; stem: string; options: { id: string; text: string }[] };
type Result = { question_id: string; chosen: string | null; is_correct: boolean; correct_option_id: string; explanation: string };
type Out = { score: number; total: number; xp_awarded: number; results: Result[] };

export function LessonRunner({ lessonId, questions, alreadyDone }: { lessonId: string; questions: Q[]; alreadyDone: boolean }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [out, setOut] = useState<Out | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [xp, setXp] = useState<number | null>(null);
  const [reported, setReported] = useState<Record<string, boolean>>({});
  const [pending, start] = useTransition();

  if (!questions.length) return (
    <div className="card space-y-3">
      {xp !== null ? <div className="flex items-center gap-3 pop"><Bee pose="congrats" size={72} /><div><div className="font-black">Lesson complete</div><div>{xp > 0 ? `+${xp} XP` : "Already completed, no extra XP."}</div></div></div>
        : <button className="btn btn-gold w-full" disabled={pending} onClick={() => start(async () => {
          const r = await completeLessonAction(lessonId); if (r.error) setError(r.error); else setXp((r.data as { xp_awarded: number }).xp_awarded);
        })}>{alreadyDone ? "Mark complete again (no XP)" : "Mark lesson complete"}</button>}
      {error && <Notice kind="bad">{error}</Notice>}
    </div>);

  const submit = () => start(async () => {
    setError(null);
    const r = await submitQuizAction(lessonId, answers);
    if (r.error) setError(r.error); else setOut(r.data as Out);
  });
  const reset = () => { setOut(null); setAnswers({}); window.scrollTo({ top: 0 }); };
  const perfect = out && out.score === out.total;

  return (
    <section className="space-y-4" aria-label="Practice quiz">
      <div className="flex items-center gap-3"><Bee pose="study" size={56} /><h2 className="text-xl font-black">Practice quiz</h2></div>
      {out && (
        <div className="card flex items-center gap-3 pop" role="status">
          <Bee pose={perfect ? "congrats" : out.score / out.total >= 0.5 ? "celebrate" : "encourage"} size={72} />
          <div><div className="font-black text-lg">{out.score}/{out.total} correct</div>
            <div>{out.xp_awarded > 0 ? `+${out.xp_awarded} XP earned` : "No new XP this time. XP is awarded once per milestone."}</div>
            <div className="text-sm text-muted">{perfect ? "Flawless. Well done." : "Every attempt teaches you something. Read the explanations, then try again."}</div></div>
        </div>)}
      {questions.map((q, qi) => {
        const r = out?.results.find((x) => x.question_id === q.id);
        return (
          <div key={q.id} role="group" aria-labelledby={`q-${q.id}`} className="card space-y-2">
            <p id={`q-${q.id}`} className="font-bold"><span className="text-muted">Q{qi + 1}.</span> {q.stem}</p>
            {q.options.map((o) => {
              const chosen = (r ? r.chosen : answers[q.id]) === o.id; const correct = r && r.correct_option_id === o.id;
              const cls = r ? (correct ? "border-ok bg-ok-soft" : chosen ? "border-bad bg-bad-soft" : "border-line") : chosen ? "border-ink bg-gold-soft" : "border-line";
              return (<label key={o.id} className={`flex items-center gap-3 rounded-xl border-2 p-3 cursor-pointer ${cls}`}>
                <input type="radio" name={q.id} disabled={!!out} className="size-5 accent-black" checked={chosen} onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))} />
                <span>{o.text}</span>{r && correct && <span className="ml-auto font-bold text-ok">✓ Correct</span>}{r && chosen && !correct && <span className="ml-auto font-bold text-bad">✗ Your answer</span>}
              </label>);
            })}
            {r && <div className={`rounded-xl p-3 text-sm ${r.is_correct ? "bg-ok-soft" : "bg-bad-soft"}`}>
              <b>{r.is_correct ? "Correct. " : r.chosen ? "Not quite. " : "Unanswered. "}</b>{r.explanation}
              <div className="mt-2"><button type="button" className="underline text-xs" disabled={reported[q.id]} onClick={async () => {
                const reason = window.prompt("What looks wrong or confusing about this question?"); if (!reason || reason.trim().length < 3) return;
                const x = await reportQuestionAction(q.id, reason); if (x.ok) setReported((p) => ({ ...p, [q.id]: true }));
              }}>{reported[q.id] ? "Reported, thank you" : "Flag this question"}</button></div></div>}
          </div>);
      })}
      {error && <Notice kind="bad">{error}</Notice>}
      {out ? <button className="btn btn-gold w-full" onClick={reset}>Try again</button>
        : <button className="btn btn-gold w-full" disabled={pending || Object.keys(answers).length === 0} onClick={submit}>
          {pending ? "Checking…" : `Check answers (${Object.keys(answers).length}/${questions.length})`}</button>}
      <p className="text-xs text-muted">Quiz XP: correct answers count the first time you see a question; the perfect bonus is for a flawless first attempt.</p>
    </section>);
}
