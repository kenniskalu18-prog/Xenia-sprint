"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Bee, type BeePose } from "@/components/Bee";
import { Icon } from "@/components/Icons";
import { Wordmark } from "@/components/Brand";
import { ShareSheet } from "@/components/AnswerExtras";
import { sfx } from "@/lib/sfx";

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Plain full-screen finish page: the mascot moves, then Total XP, Accuracy and Time appear one by one with a pop. Claim XP sends the XP up to the top bar. */
export function LessonComplete({ title, pose, xp, accuracy, seconds, course, onClaim }: { title: string; pose: BeePose; xp: number; accuracy: number; seconds: number; course: string; onClaim: () => void }) {
  const [shown, setShown] = useState(0);
  const [fly, setFly] = useState(false);
  const [share, setShare] = useState(false);
  const claimed = useRef(false);
  useEffect(() => {
    const ts = [600, 1200, 1800].map((d, i) => setTimeout(() => { setShown(i + 1); sfx.pop(); }, d));
    return () => ts.forEach(clearTimeout);
  }, []);
  const claim = () => {
    if (claimed.current) return; claimed.current = true; setFly(true); sfx.badge();
    setTimeout(onClaim, 1100);
  };
  const good = accuracy >= 70 ? "Good" : accuracy >= 40 ? "Okay" : "Practise";
  const tiles = [
    { k: "Total XP", v: String(xp), c: "var(--color-gold)", t: "text-gold-deep", icon: <Icon name="bolt" size={26} /> },
    { k: good, v: `${accuracy}%`, c: "var(--color-ok)", t: "text-ok-dark", icon: <Icon name="target" size={26} /> },
    { k: "Time", v: mmss(seconds), c: "var(--color-info)", t: "text-info-dark", icon: <Icon name="bulb" size={26} /> },
  ];
  return createPortal(<div className="fixed inset-0 z-[85] bg-paper flex flex-col" role="status" aria-live="polite">
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-5">
      <div className="mascot-bob"><Bee pose={pose} size={200} /></div>
      <h1 className="text-3xl text-center" style={{ color: "var(--color-gold-deep, #B38800)" }}>{title}</h1>
      <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
        {tiles.map((t, i) => (<div key={t.k} className={`rounded-2xl border-2 overflow-hidden text-center ${i < shown ? "tile-pop" : "opacity-0"}`} style={{ borderColor: t.c }}>
          <div className="text-[11px] font-black uppercase tracking-widest py-1 text-white" style={{ background: t.c }}>{t.k}</div>
          <div className={`py-3 font-black text-2xl flex items-center justify-center gap-1 ${t.t}`}>{t.icon}<span className="tabular-nums">{t.v}</span></div></div>))}
      </div>
    </div>
    <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex items-center gap-3 max-w-2xl w-full mx-auto">
      <button type="button" aria-label="Share your result" onClick={() => setShare(true)} className="grid place-items-center size-14 rounded-2xl border-2 border-b-4 border-line text-info shrink-0"><Icon name="share" size={24} /></button>
      <button type="button" onClick={claim} disabled={shown < 3} className="btn btn-theme flex-1 !min-h-14 !text-base" aria-label={xp > 0 ? "Claim XP" : "Continue"}>{xp > 0 ? "CLAIM XP" : "CONTINUE"}</button>
    </div>
    {fly && Array.from({ length: 7 }, (_, i) => <span key={i} className="xp-fly" style={{ left: `${40 + (i % 4) * 7}%`, animationDelay: `${i * 70}ms` }} aria-hidden><Icon name="bolt" size={30} /></span>)}
    {share && <ShareSheet onClose={() => setShare(false)} label="Share" text={`I just finished "${title}" on Xenia Sprint: ${xp} XP at ${accuracy}% accuracy in ${mmss(seconds)}. Study with me:`}>
      <div className="space-y-3"><div className="flex items-center justify-between gap-2"><div className="font-black text-lg leading-snug">I am acing my {course} lessons!</div><Bee pose="celebrate" size={80} /></div>
        <div className="rounded-2xl p-3 space-y-2" style={{ background: "#F5F7FA" }}>
          {[["XP earned", String(xp)], ["Accuracy", `${accuracy}%`], ["Time spent", mmss(seconds)]].map(([k, v]) => <div key={k} className="flex justify-between font-bold text-sm"><span style={{ color: "#555" }}>{k}</span><span>{v}</span></div>)}</div>
        <div className="grid place-items-center pt-1"><Wordmark height={28} /></div></div>
    </ShareSheet>}
  </div>, document.body);
}

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
/** One-a-day screen after the first lesson of the day: the streak number, then today's tick flips into its weekday. Share, or see you tomorrow. */
export function DayStreakScreen({ streak, onDone }: { streak: number; onDone: () => void }) {
  const names = ["S", "M", "T", "W", "T", "F", "S"];
  const [flipped, setFlipped] = useState(false);
  useEffect(() => { sfx.badge(); const t = setTimeout(() => { setFlipped(true); sfx.pop(); }, 1100); return () => clearTimeout(t); }, []);
  // The last seven days ending today, so a streak that began last week still shows every day of it ticked.
  const days = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return { n: names[d.getDay()], ago: 6 - k }; });
  const share = async () => {
    const text = `${streak} day streak on Xenia Sprint. Join me.`;
    try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url: window.location.origin }); return; } } catch { /* cancelled */ }
    try { await navigator.clipboard.writeText(`${text} ${window.location.origin}`); } catch { /* ignore */ }
  };
  return createPortal(<div className="fixed inset-0 z-[86] bg-paper flex flex-col" role="status" aria-live="polite">
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-5">
      <div className="flex items-end justify-center"><span className="text-orange-500 mascot-bob -mr-5"><Icon name="fire" size={120} /></span><Bee pose="study" size={110} /></div>
      <div className="text-center"><div className="text-8xl font-black leading-none text-orange-500">{streak}</div><div className="text-2xl font-black text-orange-500">day streak</div></div>
      <div className="w-full max-w-sm rounded-3xl border-2 border-line p-4">
        <div className="grid grid-cols-7 gap-2">{days.map((d, i) => { const isToday = d.ago === 0; const on = d.ago < streak && (!isToday || flipped);
          return (<div key={i} className="grid justify-items-center gap-1.5"><span className={`text-xs font-black ${isToday ? "text-orange-500" : "text-muted"}`}>{d.n}</span>
            <span className={`grid place-items-center size-9 rounded-full ${on ? "bg-orange-500 text-white" : "bg-snow border-2 border-line"} ${isToday && flipped ? "tile-flip" : ""}`}>{on && <Icon name="check" size={18} />}</span></div>); })}</div>
        <p className="mt-3 text-center font-bold text-muted">{streak <= 1 ? "A streak is born! Study every day to help it grow." : `${streak} days in a row. Keep it up.`}</p>
      </div>
    </div>
    <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] max-w-2xl w-full mx-auto space-y-2">
      <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={share} aria-label="Share your streak">SHARE</button>
      <button type="button" className="w-full min-h-12 font-black text-muted" onClick={onDone} aria-label="See you tomorrow">SEE YOU TOMORROW</button>
    </div>
  </div>, document.body);
}
