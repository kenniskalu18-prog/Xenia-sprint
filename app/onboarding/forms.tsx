"use client";
import { startTransition, useActionState, useState } from "react";
import { finishOnboarding } from "./actions";
import { STUDY_COURSES } from "@/lib/studyCourses";
import { signOut } from "@/app/(auth)/actions";
import { Notice } from "@/components/ui";
import { Icon } from "@/components/Icons";
import { Bee, type BeePose } from "@/components/Bee";
import { SchoolPicker, schoolValue } from "@/components/SchoolPicker";

type C = { id: string; title: string; description: string; color: string };
const WHY = ["For my coursework and tests", "To revise for examinations", "To understand the lectures better", "To catch up on topics I missed", "To build a daily study habit", "Just to see how it works"];
const LEVEL: [string, string][] = [["new", "I am new to this course"], ["some", "I know a little already"], ["fair", "I know a fair amount"], ["strong", "I am revising material I know well"]];
const RECALL: [string, string][] = [["little", "Hardly anything yet"], ["some", "Some of it"], ["most", "Most of it"]];

/** One question per screen, like a short chat. The form is submitted on the last screen. */
export function OnboardingForms({ courses, needPhone }: { hasCohort?: boolean; courses: C[]; needPhone?: boolean }) {
  const [study, setStudy] = useState(""); const [otherStudy, setOtherStudy] = useState(""); const [phone, setPhone] = useState("");
  const studying = (study === "Other" ? otherStudy : study).trim();
  const [s2, finish, p2] = useActionState(finishOnboarding, undefined);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [why, setWhy] = useState<string[]>([]);
  const [level, setLevel] = useState("");
  const [recall, setRecall] = useState("");
  const [picked, setPicked] = useState<string[]>(courses.length === 1 ? [courses[0].id] : []);
  const [goal, setGoal] = useState(1);
  const [code, setCode] = useState("");
  const [refer, setRefer] = useState("");
  const [school, setSchool] = useState(""); const [otherSchool, setOtherSchool] = useState(""); const [showSchool, setShowSchool] = useState(true);
  const steps: { pose: BeePose; say: string; ok: boolean; body: React.ReactNode }[] = [
    { pose: "welcome", say: "Hi, I am Xenia. What should I call you?", ok: name.trim().length >= 2, body: <>
      <input aria-label="Display name" autoFocus maxLength={40} className="input !text-lg" placeholder="Your first name" value={name} onChange={(e) => setName(e.target.value)} />
      <p className="text-xs font-semibold text-muted">Only this name is shown to classmates. Your email is never displayed.</p></> },
    { pose: "study", say: "Why are you learning with us? Pick all that apply.", ok: why.length > 0, body: <>{WHY.map((w) => <Opt key={w} on={why.includes(w)} onClick={() => setWhy((a) => a.includes(w) ? a.filter((x) => x !== w) : [...a, w])} multi>{w}</Opt>)}</> },
    { pose: "encourage", say: "What do you want to start learning?", ok: picked.length > 0, body: <>{courses.map((c) => <Opt key={c.id} on={picked.includes(c.id)} onClick={() => setPicked((a) => a.includes(c.id) ? a.filter((x) => x !== c.id) : [...a, c.id])} multi><span className="font-black">{c.title}</span>{c.description && <span className="block text-sm font-semibold text-muted">{c.description}</span>}</Opt>)}
      {!courses.length && <Notice>No courses are published yet. Ask an administrator.</Notice>}</> },
    { pose: "study", say: "How much do you know about it already?", ok: !!level, body: <>{LEVEL.map(([v, t]) => <Opt key={v} on={level === v} onClick={() => setLevel(v)}>{t}</Opt>)}</> },
    { pose: "celebrate", say: "How much can you remember from your last classes?", ok: !!recall, body: <>{RECALL.map(([v, t]) => <Opt key={v} on={recall === v} onClick={() => setRecall(v)}>{t}</Opt>)}</> },
    { pose: "encourage", say: "Which school are you from?", ok: schoolValue(school, otherSchool).length >= 2, body: <SchoolPicker school={school} other={otherSchool} show={showSchool} onSchool={setSchool} onOther={setOtherSchool} onShow={setShowSchool} /> },
    { pose: "study", say: "What course are you studying?", ok: studying.length >= 2, body: <>
      <select aria-label="Course of study" className="input !text-lg" value={study} onChange={(e) => setStudy(e.target.value)}><option value="" disabled>Choose your course</option>{STUDY_COURSES.map((c) => <option key={c}>{c}</option>)}</select>
      {study === "Other" && <input aria-label="Your course" className="input" maxLength={80} placeholder="Type your course" value={otherStudy} onChange={(e) => setOtherStudy(e.target.value)} />}</> },
    ...(needPhone ? [{ pose: "encourage" as BeePose, say: "What is your phone number?", ok: /^\+?\d{10,15}$/.test(phone.replace(/[\s().-]/g, "")), body: <>
      <input aria-label="Phone number" className="input !text-lg" type="tel" inputMode="tel" autoComplete="tel" placeholder="08012345678" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <p className="text-xs font-semibold text-muted">So we can reach you when you win a prize. Only Xenia Sprint admins can see it.</p></> }] : []),
    { pose: "sprint", say: "Set a daily goal. You can change it later.", ok: true, body: <>{([[1, "Casual", "1 lesson a day"], [2, "Steady", "2 lessons a day"], [3, "Serious", "3 lessons a day"]] as [number, string, string][]).map(([v, n, d]) => <Opt key={v} on={goal === v} onClick={() => setGoal(v)}><span className="font-black">{n}</span><span className="block text-sm font-semibold text-muted">{d}</span></Opt>)}</> },
  ];
  steps.push({ pose: "congrats", say: "Do you have a class code? It is optional.", ok: true, body: <>
    <input aria-label="Class code" className="input uppercase tracking-widest" autoComplete="off" placeholder="Leave blank to learn on your own" value={code} onChange={(e) => setCode(e.target.value)} />
    <p className="text-xs font-semibold text-muted">A class code puts you on your class leaderboard. If you do not have one, just continue. You can add it later from the Compete tab.</p>
    <label htmlFor="ref-new" className="block pt-2 font-black">Did a friend refer you?</label>
    <input id="ref-new" className="input" autoCapitalize="none" autoComplete="off" placeholder="Their referral code (optional)" value={refer} onChange={(e) => setRefer(e.target.value)} />
    <p data-noplay className="text-xs font-semibold text-muted">You get 20% off your first month when you pay.</p></> });
  const last = step === steps.length - 1, cur = steps[step];
  // Signs out and returns to the start page, to use another account. Not a submit button, so Enter never triggers it.
  const leave = () => startTransition(() => { void signOut(); });
  return (
    <form action={finish} className="space-y-5" onKeyDown={(e) => { if (e.key !== "Enter" || (e.target as HTMLElement).tagName === "BUTTON") return; e.preventDefault(); if (!last && cur.ok) setStep(step + 1); }}>
      <input type="hidden" name="name" value={name.trim()} /><input type="hidden" name="study" value={studying} /><input type="hidden" name="phone" value={phone} /><input type="hidden" name="school" value={schoolValue(school, otherSchool)} /><input type="hidden" name="show_school" value={showSchool ? "1" : "0"} /><input type="hidden" name="level" value={level} /><input type="hidden" name="recall" value={recall} /><input type="hidden" name="goal" value={goal} /><input type="hidden" name="class_code" value={code.trim()} /><input type="hidden" name="referral" value={refer.trim()} />
      {why.map((w) => <input key={w} type="hidden" name="why" value={w} />)}{picked.map((c) => <input key={c} type="hidden" name="courses" value={c} />)}
      <div className="flex items-center gap-3">
        {step > 0 ? <button type="button" aria-label="Back" className="text-muted" onClick={() => setStep(step - 1)}><Icon name="back" size={26} /></button> : <button type="button" onClick={leave} aria-label="Back to sign in" className="text-muted"><Icon name="back" size={26} /></button>}
        <div className="flex-1 h-3 rounded-full bg-line overflow-hidden" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={steps.length}><div className="h-full rounded-full bg-ok transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      </div>
      <div className="flex items-center gap-3"><Bee pose={cur.pose} size={84} /><div className="rounded-2xl border-2 border-line bg-paper px-4 py-3 font-black text-lg leading-snug">{cur.say}</div></div>
      <div className="space-y-2">{cur.body}</div>
      {s2?.error && <Notice kind="bad">{s2.error}</Notice>}
      {/* The two buttons need their own keys. Sharing one, "Continue" turned into "submit" during the same tap, so the code screen sent itself before anyone could type. */}
      {last
        ? <button key="finish" type="submit" className="btn btn-gold w-full !min-h-14 !text-base" disabled={p2 || !cur.ok} aria-label="Start learning">{p2 ? "Saving" : code.trim() || refer.trim() ? "SAVE AND START LEARNING" : "SKIP AND START LEARNING"}</button>
        : <button key="next" type="button" className="btn btn-gold w-full !min-h-14 !text-base" disabled={!cur.ok} onClick={() => setStep(step + 1)} aria-label="Continue">CONTINUE</button>}
      {step === 0 && <p className="text-center"><button type="button" onClick={leave} className="font-black text-info uppercase tracking-wide text-xs p-3">Wrong account? Sign out</button></p>}
    </form>
  );
}

function Opt({ on, onClick, multi, children }: { on: boolean; onClick: () => void; multi?: boolean; children: React.ReactNode }) {
  return <button type="button" role={multi ? "checkbox" : "radio"} aria-checked={on} onClick={onClick} className={`w-full text-left rounded-2xl border-2 border-b-4 p-4 font-bold flex items-center gap-3 ${on ? "border-info bg-info-soft" : "border-line"}`}>
    <span className={`grid place-items-center size-6 shrink-0 border-2 ${multi ? "rounded-md" : "rounded-full"} ${on ? "border-info bg-info text-white" : "border-line"}`}>{on && <Icon name="check" size={14} />}</span><span className="min-w-0">{children}</span></button>;
}
