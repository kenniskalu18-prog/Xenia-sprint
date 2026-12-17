"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icons";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Live mm:ss countdown. */
export function Countdown({ secs }: { secs: number }) {
  const [left, setLeft] = useState(Math.max(0, Math.round(secs)));
  useEffect(() => { setLeft(Math.max(0, Math.round(secs))); const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000); return () => clearInterval(t); }, [secs]);
  return <>{left > 0 ? fmt(left) : "now. Reload to see it"}</>;
}

/** Heart count in the top bar. Tap to see lives, the countdown and how they refill. */
export function HeartsPill({ hearts, nextIn }: { hearts: number; nextIn: number }) {
  const [open, setOpen] = useState(false);
  return (<>
    <button type="button" className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-black text-sm text-bad" aria-label={`${hearts} hearts. Tap for details`} onClick={() => setOpen(true)}>
      <Icon name="heart" size={22} /><span className="text-ink">{hearts}</span>
    </button>
    {open && createPortal(<div className="hearts-sheet" role="dialog" aria-modal="true" aria-label="Hearts" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className="text-center space-y-3">
        <h2 className="text-2xl">Hearts</h2>
        <div className="flex justify-center gap-1.5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`heart-slot ${i < hearts ? "" : "empty"}`}><Icon name="heart" size={34} /></span>)}</div>
        <p className="font-black">{hearts >= 5 ? "Hearts full" : hearts === 0 ? "You are out of hearts" : `${hearts} of 5 hearts`}</p>
        {hearts < 5 && <p className="font-bold text-muted">Next heart in <b className="text-ink"><Countdown secs={nextIn} /></b></p>}
        <p className="text-sm font-semibold text-muted">You lose a heart for each wrong answer in a quiz. One heart comes back every 20 minutes, up to 5. Or practice: answer 5 questions correctly (no hearts lost) to earn one now.</p>
        {hearts < 5 && <Link href="/practice" className="btn btn-theme w-full" onClick={() => setOpen(false)}>Practice to earn a heart</Link>}
        <button className="btn w-full" onClick={() => setOpen(false)}>Close</button>
      </div>
    </div>, document.body)}
  </>);
}
