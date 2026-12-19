"use client";
import Link from "next/link";
import { PartQuiz } from "../../(app)/atlas/quiz/quiz";
import { jumpAction } from "../../(app)/actions";
import type { SecQ } from "@/components/Sections";
import { useState } from "react";

export function JumpQuiz({ id, qs, unit }: { id: string; qs: SecQ[]; unit: string }) {
  const [res, setRes] = useState<boolean | null>(null);
  return (<>
    <PartQuiz qs={qs} count={qs.length} title={`Jump to ${unit}`} timed limit={25} leave="/learn" saveKey={`jump:${id}`}
      onDone={async (good, total) => { const r = await jumpAction(id, good, total); setRes(r?.passed ?? false); return r; }}
      practiceNote="You need at least 90% to jump. Pass and every lesson before this unit is marked done, with no XP. Miss it and nothing changes." />
    {res !== null && <div className="fixed inset-x-0 bottom-0 z-[70] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-paper border-t-2 border-line"><div className="max-w-2xl mx-auto space-y-2">
      <p className="text-center font-black">{res ? `Jump complete. You are now at ${unit}.` : "Not quite 90%. Your progress was not changed."}</p>
      <Link href="/learn" className="btn btn-gold w-full !min-h-14" aria-label="Back to the map">BACK TO THE MAP</Link></div></div>}
  </>);
}
