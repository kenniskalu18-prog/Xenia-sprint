"use client";
import { useState } from "react";
import Link from "next/link";
import { PartQuiz } from "../../../(app)/atlas/quiz/quiz";
import { replayAwardAction, legendaryPartialAction } from "../../../(app)/actions";
import { Mascot } from "@/components/Mascot";
import { Gem, Gold } from "@/components/Currency";
import { Icon } from "@/components/Icons";
import { StreakTouch } from "@/components/StreakTouch";
import type { SecQ } from "@/components/Sections";

const RULES = [
  "Answer every question. You can miss at most two.",
  "Pass and you earn 20 XP, once for each lesson.",
  "Each question costs 2 coins, right or wrong.",
  "Run out of coins and the run pauses. Refill with diamonds to carry on, or stop and keep a little XP for how far you got.",
  "Questions are the hardest ones from this lesson, and the clock is short.",
];

/** Replay of a finished lesson: Review (+5 XP) or Legendary (+20 XP, at most two mistakes, 2 coins a question). */
export function Replay({ id, mode, qs, title, gold, gems }: { id: string; mode: "review" | "legendary"; qs: SecQ[]; title: string; gold: number; gems: number }) {
  const leg = mode === "legendary";
  const [go, setGo] = useState(!leg);
  if (!go) return (
    <div className="themed fixed inset-0 z-40 flex flex-col bg-paper">
      <header className="shrink-0 flex items-center gap-3 px-4 min-h-14" style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}>
        <Link href="/learn" aria-label="Leave" className="grid place-items-center size-10 -ml-2 rounded-full text-muted"><Icon name="close" size={26} /></Link>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-snow px-2.5 py-1 text-sm font-black"><Gold size={18} />{gold}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-snow px-2.5 py-1 text-sm font-black"><Gem size={18} />{gems}</span>
      </header>
      <div className="flex-1 overflow-y-auto"><div className="max-w-2xl mx-auto px-5 py-4 space-y-5">
        <div className="flex items-center gap-3"><Mascot name="blitz" size={96} motion="bob" /><div><div className="text-xs font-black uppercase tracking-widest text-muted">Legendary</div><h1 className="text-2xl leading-tight">{title}</h1></div></div>
        <ul className="space-y-3">{RULES.map((r, k) => <li key={k} className="flex gap-3 font-bold"><span className="grid place-items-center size-7 rounded-full bg-info text-white text-sm font-black shrink-0">{k + 1}</span><span className="leading-snug pt-0.5">{r}</span></li>)}</ul>
      </div></div>
      <div className="shrink-0 border-t-2 border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><div className="max-w-2xl mx-auto"><button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setGo(true)}>START LEGENDARY</button></div></div>
    </div>);
  return <><StreakTouch /><PartQuiz qs={qs} count={qs.length} title={leg ? `Legendary, ${title}` : `Review, ${title}`} timed={leg} limit={leg ? 15 : 20} leave="/learn" saveKey={`replay:${mode}:${qs.length}:${id}`}
    coinRun={leg ? { cost: 2, gold, gems, maxMiss: 2 } : undefined}
    onDone={async (good, total, answered) => {
      if (leg && good < total - 2) return legendaryPartialAction(id, answered, total);
      if (leg && answered < total) return legendaryPartialAction(id, answered, total);
      return replayAwardAction(id, mode, good, total);
    }}
    practiceNote={leg ? "Legendary: at most two mistakes, 2 coins a question. 20 XP the first time you pass." : "Review: 20 questions. 5 XP when you get at least half right, for your first 2 reviews of this lesson."} /></>;
}
