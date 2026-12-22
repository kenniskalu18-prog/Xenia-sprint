"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";
import { startAmbient, stopAmbient } from "@/lib/ambient";
import { currentSound } from "@/lib/studySound";
import { useOnline } from "@/lib/useOnline";

/** A lesson on the map. Tapping it opens a card with the lesson number, the XP on offer and a Start button. */
export function NodeStart({ href, className, label, title, no, total, xp, state, off, children, body, noCta }: { body?: string; noCta?: boolean; href: string; className: string; label: string; title: string; no: number; total: number; xp: number; state: "open" | "done" | "locked"; off: number; children: React.ReactNode }) {
  const online = useOnline();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);   // stays mounted while the closing animation plays
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) { setShown(true); return; } const t = setTimeout(() => setShown(false), 220); return () => clearTimeout(t); }, [open]);
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", off); return () => document.removeEventListener("pointerdown", off);
  }, [open]);
  // Ambient music plays while the lesson card is open and stops when it closes or you leave.
  useEffect(() => { if (currentSound() !== "off") return; if (open) startAmbient(true); else stopAmbient(); return () => { if (currentSound() === "off") stopAmbient(); }; }, [open]);
  const cta = state === "locked" ? "READ THE NOTES" : `START +${xp} XP`;
  const lessonId = href.split("/").pop();
  return (<div ref={ref} className="node-wrap">
    <button type="button" aria-label={label} aria-expanded={open} className={className} onClick={() => { setOpen((v) => !v); if (!open) { sfx.pop(); if (currentSound() === "off") startAmbient(true); } }}>{children}</button>
    {shown && <div className={`node-pop ${state} ${open ? "pop-in" : "pop-out"}`} style={{ translate: `calc(-50% - ${off}px) 0`, transformOrigin: `calc(50% + ${off}px) -12px` }} role="dialog" aria-label={title}>
      <span className="node-pop-tip" style={{ marginLeft: off }} aria-hidden />
      <div className="node-pop-t">{title}</div>
      <div className="node-pop-s">{body ?? (state === "locked" ? "Pass the lesson before it to unlock the quiz" : `Lesson ${no} of ${total}`)}</div>
      {state === "done" ? <>
        <Link href={`/lesson/${lessonId}?review=1`} className="node-pop-go" onClick={() => sfx.tap()}>READ NOTES</Link>
        {online ? <Link href={`/lesson/${lessonId}/replay?m=legendary`} className="node-pop-go node-pop-leg" onClick={() => sfx.tap()}>LEGENDARY +40 XP</Link> : <span className="node-pop-go" style={{ opacity: 0.55 }}>NEEDS INTERNET</span>}
      </> : noCta && state === "locked" ? null : !online && state !== "locked" ? <span className="node-pop-go" style={{ opacity: 0.55 }}>NEEDS INTERNET</span> : <Link href={href} className="node-pop-go" onClick={() => sfx.tap()}>{cta}</Link>}
    </div>}
  </div>);
}
