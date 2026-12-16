"use client";
import { useActionState } from "react";
import { finishOnboarding } from "./actions";
import { Notice } from "@/components/ui";

type C = { id: string; title: string; description: string; color: string };
export function OnboardingForms({ hasCohort, courses }: { hasCohort: boolean; courses: C[] }) {
  const [s2, finish, p2] = useActionState(finishOnboarding, undefined);
  return (
    <form action={finish} className="space-y-4">
      <div className="space-y-2"><h2 className="font-black text-lg">Your profile</h2>
        <label className="label" htmlFor="name">Display name (shown on leaderboards)</label>
        <input id="name" name="name" required minLength={2} maxLength={40} className="input" placeholder="e.g. Ada" />
        <p className="text-xs text-muted">Only this name is shown to classmates. Your email is never displayed.</p></div>
      <fieldset className="space-y-2"><legend className="font-black text-lg mb-1">Courses</legend>
        {courses.map((c) => (
          <label key={c.id} className="flex items-start gap-3 rounded-2xl border-2 border-line p-3 cursor-pointer has-[:checked]:border-gold has-[:checked]:bg-gold-soft">
            <input type="checkbox" name="courses" value={c.id} className="mt-1 size-6 accent-[#d9a600]" />
            <span><span className="font-bold">{c.title}</span><span className="block text-sm text-muted">{c.description}</span></span>
          </label>))}
        {!courses.length && <Notice>No courses are published yet. Ask an administrator.</Notice>}
      </fieldset>
      <fieldset><legend className="font-black text-lg">Daily goal</legend>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {[[1, "Casual", "1 lesson"], [2, "Steady", "2 lessons"], [3, "Serious", "3 lessons"]].map(([v, n, d]) => (
            <label key={v} className="rounded-2xl border-2 border-line p-3 text-center cursor-pointer has-[:checked]:border-gold has-[:checked]:bg-gold-soft">
              <input type="radio" name="goal" value={v} defaultChecked={v === 1} className="sr-only" /><div className="font-bold">{n}</div><div className="text-xs text-muted">{d} a day</div>
            </label>))}
        </div></fieldset>
      {!hasCohort && <div className="space-y-2"><h2 className="font-black text-lg">Class code (optional)</h2>
        <p className="text-sm text-muted">Learning on your own is the default. If you have a class code, add it for your class leaderboard. You can also do this later from the Compete tab.</p>
        <label className="label" htmlFor="class_code">Class code</label>
        <input id="class_code" name="class_code" className="input uppercase tracking-widest" autoComplete="off" placeholder="Leave blank to learn on your own" /></div>}
      <div className="rounded-2xl bg-snow p-4 text-sm space-y-1"><div className="font-black">How it works</div>
        <p><b>XP</b> rewards learning, it is not a grade. <b>Streaks</b> count days you finish a lesson (Africa/Lagos time). <b>Class leaderboards</b> reset Monday and appear once you join a class. <b>Badges</b> unlock as you reach milestones.</p></div>
      {s2?.error && <Notice kind="bad">{s2.error}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={p2}>{p2 ? "Saving…" : "Start learning"}</button>
    </form>
  );
}
