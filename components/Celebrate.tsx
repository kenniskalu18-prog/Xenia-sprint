"use client";
import { useEffect } from "react";
import { sfx } from "@/lib/sfx";

export type CelebrateTone = "gold" | "purple" | "green" | "blue" | "orange";
const TONE: Record<CelebrateTone, string> = { gold: "#FFC800", purple: "#8B5CF6", green: "#22A559", blue: "#1CB0F6", orange: "#FF7A2F" };

/** One full-screen "you got something" moment: used for levels, leagues, purchases, coins, diamonds. */
export function Celebrate({ kicker, title, body, art, tone = "gold", cta = "CONTINUE", stats, onDone }: {
  kicker: string; title: string; body?: string; art: React.ReactNode; tone?: CelebrateTone; cta?: string; stats?: { label: string; value: string }[]; onDone: () => void;
}) {
  useEffect(() => { const t = setTimeout(() => sfx.fanfare(), 300); return () => clearTimeout(t); }, []);
  const c = TONE[tone];
  return (<div className="fixed inset-0 z-[89] bg-paper flex flex-col" role="dialog" aria-modal="true" aria-label={title}>
    <div aria-hidden className="absolute inset-x-0 top-0 h-1/2 pointer-events-none" style={{ background: `radial-gradient(ellipse at 50% 30%, color-mix(in srgb, ${c} 28%, transparent), transparent 70%)` }} />
    <div className="relative flex-1 flex flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="text-sm font-black uppercase tracking-widest" style={{ color: c }}>{kicker}</p>
      <div className="cu-pop">{art}</div>
      <h1 className="text-3xl cu-rise">{title}</h1>
      {body && <p className="font-bold text-muted max-w-xs cu-rise">{body}</p>}
      {stats && <div className="flex gap-3 cu-rise">{stats.map((x) => <span key={x.label} className="rounded-2xl border-2 border-line px-4 py-2"><span className="block text-xl font-black">{x.value}</span><span className="block text-xs font-black uppercase tracking-wider text-muted">{x.label}</span></span>)}</div>}
    </div>
    <div className="relative p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-w-2xl w-full mx-auto"><button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={onDone}>{cta}</button></div>
  </div>);
}
