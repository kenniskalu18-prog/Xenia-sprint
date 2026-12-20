"use client";
import { useState } from "react";
import { PartQuiz } from "@/app/(app)/atlas/quiz/quiz";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Bee } from "@/components/Bee";
import type { SecQ } from "@/components/Sections";

type P = { qs: SecQ[]; count: number; title: string; timed: boolean; limit: number; leave: string; ordered: boolean; saveKey: string };

/** A Blitz opened from a shared link: the player can choose to let the person who sent it see their score. */
export function LinkQuiz({ code, by, ...p }: P & { code: string; by: string | null }) {
  const [started, setStarted] = useState(false), [see, setSee] = useState(false), [timed, setTimed] = useState(p.timed), [sent, setSent] = useState<string | null>(null);
  if (!started) return (<div className="max-w-xl mx-auto space-y-5 text-center py-6">
    <div className="flex justify-center"><Bee pose="cheer" size={130} /></div>
    <h1 className="text-2xl">{by ? `${by} sent you a Blitz` : "A Blitz for you"}</h1>
    <p className="font-semibold text-muted">{p.count} questions. Practice only, no hearts lost.</p>
    {by && <label className="flex items-center justify-center gap-3 text-sm font-bold"><input type="checkbox" checked={see} onChange={(e) => setSee(e.target.checked)} className="size-5" />Let {by} see my result</label>}
    <label className="flex items-center justify-center gap-3 text-sm font-bold"><input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="size-5" />Timed. Harder questions get more time.</label>
    <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setStarted(true)}>START BLITZ</button>
  </div>);
  return (<>
    {sent && <div className="fixed inset-x-0 z-[90] flex justify-center px-4 pointer-events-none" style={{ top: "calc(env(safe-area-inset-top, 0px) + 0.75rem)" }} role="status"><div className="rounded-2xl border-2 border-line bg-paper shadow-lg px-4 py-2 font-black text-sm">{sent}</div></div>}
    <PartQuiz {...p} timed={timed} onDone={async (good, total) => { const { error } = await supabaseBrowser().rpc("link_result_submit", { p_code: code, p_score: good, p_total: total, p_share: see }); if (!error && by) setSent(see ? `${good}/${total} sent to ${by}` : `You scored ${good}/${total}`); setTimeout(() => setSent(null), 6000); return null; }} />
  </>);
}
