"use client";
import { useState } from "react";
import { Bee, type BeePose } from "@/components/Bee";
import { Icon } from "@/components/Icons";
import { Wordmark } from "@/components/Brand";
import { ShareSheet } from "@/components/AnswerExtras";

export type Tier = { min: number; label: string; name: string; from: string; to: string; flame: string; flame2: string; ring: string; pose: BeePose; line: string };

/** One look per stretch of days: the flame, the sky and the bee change as the streak grows. */
export const TIERS: Tier[] = [
  { min: 1000, label: "1000 days", name: "Legend", from: "#2B1055", to: "#7B2FF7", flame: "#FFE45C", flame2: "#FF8A00", ring: "#FFD84D", pose: "grad", line: "One thousand days. The top of the ladder." },
  { min: 730, label: "2 years", name: "Two years", from: "#3A0CA3", to: "#7209B7", flame: "#FFD84D", flame2: "#F72585", ring: "#FFD84D", pose: "grad", line: "Two years of showing up. Few get here." },
  { min: 365, label: "1 year", name: "One year", from: "#4B1D9B", to: "#9B5DE5", flame: "#FFD84D", flame2: "#FF7A00", ring: "#FFD84D", pose: "grad", line: "A full year. Remarkable." },
  { min: 180, label: "6 months", name: "Half a year", from: "#0F766E", to: "#2DD4BF", flame: "#CFFAFE", flame2: "#22D3EE", ring: "#A7F3D0", pose: "cool", line: "Six months of steady work." },
  { min: 90, label: "3 months", name: "Three months", from: "#0369A1", to: "#38BDF8", flame: "#E0F2FE", flame2: "#38BDF8", ring: "#BAE6FD", pose: "cool", line: "Three months without a break." },
  { min: 50, label: "50 days", name: "Fifty days", from: "#BE185D", to: "#F472B6", flame: "#FFE4EC", flame2: "#FB7185", ring: "#FBCFE8", pose: "cheer", line: "Fifty days. Very few people get this far." },
  { min: 30, label: "1 month", name: "One month", from: "#DC2626", to: "#FB923C", flame: "#FFF1B8", flame2: "#FF6A00", ring: "#FFD84D", pose: "congrats", line: "A whole month of showing up. That is real discipline." },
  { min: 14, label: "2 weeks", name: "Two weeks", from: "#EA580C", to: "#FDBA74", flame: "#FFF3C4", flame2: "#FF8A00", ring: "#FFE08A", pose: "congrats", line: "Two weeks without a break." },
  { min: 7, label: "1 week", name: "One week", from: "#F59E0B", to: "#FDE68A", flame: "#FFFBEA", flame2: "#FFB300", ring: "#FFFFFF", pose: "celebrate", line: "One full week. Keep it going." },
  { min: 0, label: "Streak", name: "Streak", from: "#FB923C", to: "#FED7AA", flame: "#FFF7E0", flame2: "#FF9600", ring: "#FFFFFF", pose: "encourage", line: "A habit is starting." },
];
export const tierOf = (n: number) => TIERS.find((t) => n >= t.min) ?? TIERS[TIERS.length - 1];

const SPARKS = Array.from({ length: 18 }, (_, i) => ({ l: (i * 37) % 100, d: (i * 0.37) % 4, s: 5 + (i % 4) * 3, t: 3 + (i % 5) }));

/** Full-screen streak moment with a flame, a bee, floating sparks and a share button. */
export function StreakMilestone({ streak, username, earned, freezes, onDone, preview = false }: { streak: number; username: string; earned?: boolean; freezes?: number; onDone?: () => void; preview?: boolean }) {
  const t = tierOf(streak);
  const [share, setShare] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/u/${username}` : `/u/${username}`;
  const style = { "--m-from": t.from, "--m-to": t.to, "--m-flame": t.flame, "--m-flame2": t.flame2, "--m-ring": t.ring } as React.CSSProperties;
  return (
    <div className={`sm-wrap ${preview ? "sm-preview" : ""}`} style={style} role="dialog" aria-modal={!preview} aria-label={`${streak} day streak`}>
      <div className="sm-sparks" aria-hidden="true">{SPARKS.map((s, i) => <i key={i} style={{ left: `${s.l}%`, width: s.s, height: s.s, animationDelay: `${s.d}s`, animationDuration: `${s.t + 2}s` }} />)}</div>
      <div className="sm-body">
        <span className="sm-ribbon">{t.label}</span>
        <div className="sm-stage">
          <span className="sm-ring sm-ring-a" aria-hidden="true" /><span className="sm-ring sm-ring-b" aria-hidden="true" />
          <div className="sm-flame"><Icon name="fire" size={190} /></div>
          <div className="sm-bee"><Bee pose={t.pose} size={128} /></div>
        </div>
        <div className="sm-num">{streak}</div>
        <h1 className="sm-title">day streak</h1>
        <p className="sm-line">{t.line}</p>
        {!preview && (earned || (freezes ?? 0) > 0) && <p className="sm-note">{earned ? "You earned a streak freeze. It saves your streak if you miss one day." : `You have ${freezes} streak freeze${freezes === 1 ? "" : "s"} ready.`}</p>}
        <div className="sm-actions">
          <button type="button" className="sm-share" onClick={() => setShare(true)}><Icon name="share" size={20} /> Share</button>
          {!preview && <button type="button" className="sm-go" onClick={onDone} autoFocus>Continue</button>}
        </div>
      </div>
      {share && <ShareSheet bare onClose={() => setShare(false)} label="Share your streak" text={`I am on a ${streak} day streak on Xenia Sprint. Follow me:`} url={url}>
        <div className="mx-auto w-full rounded-3xl p-6 text-center" style={{ background: `linear-gradient(160deg, ${t.from}, ${t.to})`, color: "#ffffff" }}>
          <div className="grid place-items-center"><Wordmark height={28} /></div>
          <div className="grid place-items-center pt-3" style={{ color: t.flame2 }}><Icon name="fire" size={120} /></div>
          <div className="text-8xl font-black leading-none" style={{ color: t.flame }}>{streak}</div>
          <div className="text-xl font-black uppercase tracking-widest pt-1">day streak</div>
          <div className="inline-block mt-3 rounded-full px-4 py-1 text-sm font-black" style={{ background: "rgba(255,255,255,.22)" }}>{t.label}</div>
          <div className="flex justify-between text-xs font-bold pt-4" style={{ color: "rgba(255,255,255,.85)" }}><span>@{username}</span><span>{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span></div>
        </div>
      </ShareSheet>}
    </div>
  );
}
