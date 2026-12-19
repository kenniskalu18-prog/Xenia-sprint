"use client";
import Link from "next/link";
import { PartQuiz } from "../../(app)/atlas/quiz/quiz";
import { jumpAction } from "../../(app)/actions";
import type { SecQ } from "@/components/Sections";
import { useState } from "react";
import { Bee } from "@/components/Bee";
import { Icon } from "@/components/Icons";

export function JumpQuiz({ id, qs, unit }: { id: string; qs: SecQ[]; unit: string }) {
  const [res, setRes] = useState<boolean | null>(null);
  const [step, setStep] = useState<"intro" | "rules" | "quiz">("intro");
  const fewer = Math.floor(qs.length * 0.1) + 1; // 90% needed, so you may miss up to fewer - 1
  if (step === "intro") return (<div className="fixed inset-0 z-[70] bg-paper flex flex-col" role="dialog" aria-label="Jump ahead">
    <div className="flex-1 grid place-items-center px-6 text-center"><div className="space-y-6"><div className="mascot-bob inline-block"><Bee pose="hero" size={190} /></div>
      <h1 className="text-2xl leading-snug">Pass this test to jump ahead to<br /><span className="text-info">{unit}</span>!</h1></div></div>
    <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-w-xl w-full mx-auto space-y-2">
      <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setStep("rules")}>LET&apos;S GO</button>
      <Link href="/learn" className="btn w-full !min-h-12 !border-0 !shadow-none !bg-transparent !text-info">NOT NOW</Link></div>
  </div>);
  if (step === "rules") return (<div className="fixed inset-0 z-[70] bg-paper flex flex-col" role="dialog" aria-label="Rules">
    <div className="flex items-center gap-4 p-4 pt-[max(1rem,env(safe-area-inset-top))] max-w-xl w-full mx-auto"><Link href="/learn" aria-label="Close" className="text-muted"><Icon name="close" size={26} /></Link>
      <div className="flex-1 h-3.5 rounded-full bg-line overflow-hidden"><div className="h-full w-[6%] rounded-full bar-theme" /></div>
      <span className="flex gap-0.5 text-bad" aria-label={`${fewer} mistakes allowed`}>{Array.from({ length: Math.min(5, fewer) }, (_, i) => <Icon key={i} name="heart" size={24} />)}</span></div>
    <div className="flex-1 grid place-items-center px-6"><div className="flex items-center gap-3 max-w-sm"><Bee pose="encourage" size={120} />
      <div className="rounded-2xl border-2 border-line px-4 py-3 font-black leading-snug">Make fewer than <span className="text-gold-deep">{fewer} {fewer === 1 ? "mistake" : "mistakes"}</span> to pass this challenge! Good luck!</div></div></div>
    <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-w-xl w-full mx-auto"><button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setStep("quiz")}>CONTINUE</button></div>
  </div>);
  return (<>
    <PartQuiz qs={qs} count={qs.length} title={`Jump to ${unit}`} timed limit={25} leave="/learn" saveKey={`jump:${id}`}
      onDone={async (good, total) => { const r = await jumpAction(id, good, total); setRes(r?.passed ?? false); return r; }}
      practiceNote="You need at least 90% to jump. Pass and every lesson before this unit is marked done, with no XP. Miss it and nothing changes." />
    {res !== null && <div className="fixed inset-x-0 bottom-0 z-[70] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-paper border-t-2 border-line"><div className="max-w-2xl mx-auto space-y-2">
      <p className="text-center font-black">{res ? `Jump complete. You are now at ${unit}.` : "Not quite 90%. Your progress was not changed."}</p>
      <Link href="/learn" className="btn btn-gold w-full !min-h-14" aria-label="Back to the map">BACK TO THE MAP</Link></div></div>}
  </>);
}
