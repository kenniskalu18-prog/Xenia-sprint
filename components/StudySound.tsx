"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SOUNDS, type SoundId, currentSound, getSound, holdForMedia, playSound, stopSound } from "@/lib/studySound";

const Note = ({ on }: { on: boolean }) => (<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
  <path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" />{!on && <path d="M3 3l18 18" />}</svg>);

/** Speaker button for lessons, quizzes and cards: pick a background sound or switch it off. It pauses while a video plays. */
export function StudySound({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false); const [cur, setCur] = useState<SoundId>("off"); const [mounted, setMounted] = useState(false);
  const playing = useRef(new Set<EventTarget>());
  useEffect(() => {
    setMounted(true); const s = getSound(); setCur(currentSound() !== "off" ? currentSound() : s);
    // Only start it again after the person has chosen a sound on this device, and only after a tap (browsers block sound before one).
    const kick = () => { if (s !== "off" && currentSound() === "off") playSound(s); window.removeEventListener("pointerdown", kick); };
    if (s !== "off" && currentSound() === "off") window.addEventListener("pointerdown", kick, { once: true });
    const on = (e: Event) => { if (!(e.target instanceof HTMLMediaElement)) return; playing.current.add(e.target); holdForMedia(true); };
    const off = (e: Event) => { if (!(e.target instanceof HTMLMediaElement)) return; playing.current.delete(e.target); if (!playing.current.size) holdForMedia(false); };
    document.addEventListener("play", on, true); document.addEventListener("pause", off, true); document.addEventListener("ended", off, true);
    return () => { window.removeEventListener("pointerdown", kick); document.removeEventListener("play", on, true); document.removeEventListener("pause", off, true); document.removeEventListener("ended", off, true); stopSound(); };
  }, []);
  const pick = (id: SoundId) => { setCur(id); if (id === "off") stopSound(); else playSound(id); setOpen(false); };
  return (<>
    <button type="button" onClick={() => setOpen(true)} aria-label={cur === "off" ? "Study sounds, off" : "Study sounds, on"} className={`grid size-10 place-items-center rounded-full shrink-0 ${cur === "off" ? "text-muted" : "text-info"} ${className}`}><Note on={cur !== "off"} /></button>
    {mounted && open && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Study sounds" onClick={() => setOpen(false)}>
      <div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left" }}>
        <h2 className="text-xl text-center">Study sounds</h2>
        <ul className="grid gap-2">{SOUNDS.map((s) => (<li key={s.id}><button type="button" onClick={() => pick(s.id)} className="w-full flex items-center justify-between rounded-2xl border-2 px-4 min-h-12 font-black" style={{ borderColor: cur === s.id ? "var(--color-info)" : "var(--color-line)", background: cur === s.id ? "color-mix(in srgb, var(--color-info) 12%, var(--color-paper))" : "var(--color-paper)", color: "var(--color-ink)" }}>{s.name}{cur === s.id && <span className="text-info">On</span>}</button></li>))}</ul>
        <p className="text-xs font-bold text-muted text-center">The sound stops while a video plays and comes back when it ends.</p>
        <button type="button" onClick={() => setOpen(false)} className="w-full min-h-12 font-black text-muted">Close</button>
      </div></div>, document.body)}
  </>);
}
