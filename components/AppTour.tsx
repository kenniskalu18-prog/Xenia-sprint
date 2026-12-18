"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bee, type BeePose } from "@/components/Bee";
import { Icon } from "@/components/Icons";

type Step = { pose: BeePose; title: string; body: string; href?: string };
const STEPS: Step[] = [
  { pose: "welcome", title: "Hi, I am Blitz", body: "I will show you around Xenia Sprint in about a minute. You can stop any time and take the tour again from Settings.", href: "/learn" },
  { pose: "study", title: "The map", body: "Each subject is a path of lessons. Read the notes, then answer the questions. Pass a lesson to unlock the next one. Clinical levels and the Final Boss test everything in a module.", href: "/learn" },
  { pose: "sprint", title: "Hearts", body: "A wrong answer costs a heart and you get one back every 20 minutes. Out of hearts? Open Practice and get 7 of 10 right, 10 seconds each, to earn one now." },
  { pose: "celebrate", title: "Earning XP", body: "Answer correctly on the first try to earn XP. Several correct answers in a row give a bonus. Reading lessons, flashcards and videos help you get the answers right." },
  { pose: "study", title: "Add or remove a subject", body: "Open Subjects to pick what you study. Each subject has its own path. You can join or leave a subject whenever you like.", href: "/subjects" },
  { pose: "hero", title: "Library", body: "Slides, textbooks and videos for every module. Tick a card when you finish it, and videos tick themselves when they end. A video remembers where you stopped, and every module shows how far you have got.", href: "/library" },
  { pose: "study", title: "Flashcards and diagrams", body: "Every lesson has flashcards and labelled diagrams. Flip them, then test yourself with the unlabelled version.", href: "/library" },
  { pose: "sprint", title: "Blitz and the Atlas", body: "Blitz mixes questions from any topics you choose. The Atlas lets you explore and quiz yourself on diagrams and models.", href: "/atlas" },
  { pose: "encourage", title: "Offline practice", body: "Open Offline practice from Settings to save your notes, questions and flashcards to this device. It keeps downloading while you use the app, and later it only fetches what is new.", href: "/offline" },
  { pose: "hero", title: "Compete", body: "The leaderboard ranks you by XP. Ties go to quiz accuracy, then to whoever reached the XP first. Every week your league resets: finish near the top to move up, and earn the weekly XP target to stay.", href: "/compete" },
  { pose: "celebrate", title: "Classes", body: "Join a class with its code, or create one, from the Compete tab. Classes have their own board so you can race your friends." },
  { pose: "study", title: "Planner and badges", body: "Use the Planner to plan your revision and set reminders. Badges reward streaks, XP and finishing modules.", href: "/planner" },
  { pose: "congrats", title: "You are ready", body: "Start with your first lesson on the map. I will be here in Settings if you want the tour again.", href: "/learn" },
];

/** Blitz walks a new learner through the app. Starts by itself for a new account and can be replayed from Settings. */
export function AppTour({ fresh, userId }: { fresh: boolean; userId: string }) {
  const router = useRouter();
  const key = `xs-tour:${userId}`;
  const [i, setI] = useState<number | null>(null);
  useEffect(() => {
    try { if (fresh && !localStorage.getItem(key)) { const t = setTimeout(() => setI(0), 1200); return () => clearTimeout(t); } } catch { /* ignore */ }
  }, [fresh, key]);
  useEffect(() => { const f = () => setI(0); window.addEventListener("xs-tour", f); return () => window.removeEventListener("xs-tour", f); }, []);
  const end = useCallback(() => { try { localStorage.setItem(key, "1"); } catch { /* ignore */ } setI(null); }, [key]);
  const go = (n: number) => { if (n >= STEPS.length) { end(); return; } setI(n); const h = STEPS[n].href; if (h) router.push(h); };
  if (i === null) return null;
  const s = STEPS[i]; const last = i === STEPS.length - 1;
  return (<div className="fixed inset-0 z-[70] pointer-events-none" role="dialog" aria-modal="false" aria-label="App tour">
    <div className="absolute inset-0 bg-ink/30 pointer-events-auto" onClick={() => { /* taps outside do nothing */ }} />
    <div className="absolute inset-x-0 bottom-0 pointer-events-auto px-3 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] md:pb-8 md:pl-72">
      <div className="max-w-xl mx-auto rounded-3xl border-2 border-line border-b-4 bg-paper p-4 shadow-xl">
        <div className="flex gap-3 items-start">
          <Bee pose={s.pose} size={84} />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-black uppercase tracking-widest text-muted">Blitz · {i + 1} of {STEPS.length}</div>
            <h2 className="text-xl font-black leading-tight">{s.title}</h2>
            <p className="text-sm font-semibold text-ink mt-1 leading-snug">{s.body}</p></div>
          <button type="button" onClick={end} aria-label="Skip the tour" className="shrink-0 text-muted p-1"><Icon name="close" size={22} /></button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex gap-1 flex-1" aria-hidden>{STEPS.map((_, k) => <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: k <= i ? "var(--color-ok)" : "var(--color-line)" }} />)}</div>
          {i > 0 && <button type="button" className="btn !min-h-11 !px-4" onClick={() => go(i - 1)}>Back</button>}
          <button type="button" className="btn btn-theme !min-h-11 !px-5" onClick={() => go(i + 1)}>{last ? "Finish" : "Next"}</button>
        </div>
      </div>
    </div>
  </div>);
}

export function TourButton() {
  const router = useRouter();
  return (<button type="button" className="btn w-full !min-h-12" onClick={() => { router.push("/learn"); setTimeout(() => window.dispatchEvent(new Event("xs-tour")), 300); }}>Take a tour with Blitz</button>);
}
