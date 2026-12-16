"use client";
import { useActionState } from "react";
import { joinCohort, finishOnboarding } from "./actions";
import { Notice } from "@/components/ui";

type C = { id: string; title: string; description: string; color: string };
export function OnboardingForms({ hasCohort, courses }: { hasCohort: boolean; courses: C[] }) {
  const [s1, join, p1] = useActionState(joinCohort, undefined);
  const [s2, finish, p2] = useActionState(finishOnboarding, undefined);
  if (!hasCohort) return (
    <form action={join} className="card space-y-3">
      <h2 className="font-black">1. Class invite code</h2>
      <p className="text-sm text-muted">Ask your course team for the code. It links you to your class community.</p>
      <label className="label" htmlFor="code">Invite code</label>
      <input id="code" name="code" required className="input uppercase tracking-widest" autoComplete="off" />
      {s1?.error && <Notice kind="bad">{s1.error}</Notice>}
      <button className="btn btn-gold w-full" disabled={p1}>{p1 ? "Checking…" : "Join my class"}</button>
    </form>
  );
  return (
    <form action={finish} className="space-y-4">
      <div className="card space-y-2"><h2 className="font-black">2. Your profile</h2>
        <label className="label" htmlFor="name">Display name (shown on leaderboards)</label>
        <input id="name" name="name" required minLength={2} maxLength={40} className="input" placeholder="e.g. Ada" />
        <p className="text-xs text-muted">Only this name is shown to classmates. Your email is never displayed.</p></div>
      <fieldset className="card space-y-2"><legend className="font-black">Courses</legend>
        {courses.map((c) => (
          <label key={c.id} className="flex items-start gap-3 rounded-xl border border-line p-3 cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-gold-soft">
            <input type="checkbox" name="courses" value={c.id} className="mt-1 size-5 accent-black" />
            <span><span className="font-bold">{c.title}</span><span className="block text-sm text-muted">{c.description}</span></span>
          </label>))}
        {!courses.length && <Notice>No courses are published yet. Ask an administrator.</Notice>}
      </fieldset>
      <fieldset className="card"><legend className="font-black">Daily goal</legend>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {[[1, "Casual", "1 lesson"], [2, "Steady", "2 lessons"], [3, "Serious", "3 lessons"]].map(([v, n, d]) => (
            <label key={v} className="rounded-xl border-2 border-line p-3 text-center cursor-pointer has-[:checked]:border-ink has-[:checked]:bg-gold-soft">
              <input type="radio" name="goal" value={v} defaultChecked={v === 1} className="sr-only" /><div className="font-bold">{n}</div><div className="text-xs text-muted">{d} a day</div>
            </label>))}
        </div></fieldset>
      <div className="card text-sm space-y-1"><div className="font-black">How it works</div>
        <p><b>XP</b> rewards learning, it is not a grade. <b>Streaks</b> count days you finish a lesson (Africa/Lagos time). <b>Weekly leaderboards</b> reset Monday. <b>Badges</b> unlock as you reach milestones.</p></div>
      {s2?.error && <Notice kind="bad">{s2.error}</Notice>}
      <button className="btn btn-gold w-full" disabled={p2}>{p2 ? "Saving…" : "Start learning"}</button>
    </form>
  );
}
