"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { unlockAudio } from "@/lib/ambient";
import { SOUNDS, type SoundId, applyStudyVolume, bgOn, manualFor, markManual, bgType, currentSound, holdForMedia, playSound, setBg, stopSound } from "@/lib/studySound";
import { applyMusicVolume } from "@/lib/ambient";
import { getVol, setVol } from "@/lib/prefs";

const Note = ({ on }: { on: boolean }) => (<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
  <path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" />{!on && <path d="M3 3l18 18" />}</svg>);

/** Lives once in the app layout. With Background music switched on in Settings it plays the chosen type on every screen; otherwise it never starts music by itself. It softens the sound while a video or audio plays. */
export function StudySoundKeeper() {
  const playing = useRef(new Set<EventTarget>());
  const pathname = usePathname();
  useEffect(() => { const m = manualFor(); if (m && m !== pathname) { markManual(null); if (!bgOn()) stopSound(); } }, [pathname]);
  useEffect(() => {
    const sync = () => { if (bgOn()) { if (currentSound() !== bgType()) playSound(bgType()); } else if (currentSound() !== "off" && bgWas.current) stopSound(); bgWas.current = bgOn(); };
    const bgWas = { current: bgOn() };
    const first = () => { if (bgOn() && currentSound() === "off") playSound(bgType()); };
    sync();
    window.addEventListener("xs-bg-change", sync);
    document.addEventListener("pointerdown", first, { capture: true, passive: true });
    return () => { window.removeEventListener("xs-bg-change", sync); document.removeEventListener("pointerdown", first, true); };
  }, []);
  useEffect(() => { const u = () => unlockAudio(); document.addEventListener("pointerdown", u, { capture: true, passive: true }); document.addEventListener("touchend", u, { capture: true, passive: true }); return () => { document.removeEventListener("pointerdown", u, true); document.removeEventListener("touchend", u, true); }; }, []);
  useEffect(() => {
    const on = (e: Event) => { if (!(e.target instanceof HTMLMediaElement)) return; playing.current.add(e.target); holdForMedia(true); };
    const off = (e: Event) => { if (!(e.target instanceof HTMLMediaElement)) return; playing.current.delete(e.target); if (!playing.current.size) holdForMedia(false); };
    document.addEventListener("play", on, true); document.addEventListener("pause", off, true); document.addEventListener("ended", off, true);
    return () => { document.removeEventListener("play", on, true); document.removeEventListener("pause", off, true); document.removeEventListener("ended", off, true); };
  }, []);
  return null;
}

/** Speaker button for lessons, quizzes and cards: pick a background sound or switch it off. It pauses while a video plays. */
export function StudySound({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false); const [cur, setCur] = useState<SoundId>("off"); const [mounted, setMounted] = useState(false);
  const playing = useRef(new Set<EventTarget>());
  const [vol, setV] = useState(100);
  useEffect(() => { setMounted(true); setCur(currentSound()); setV(Math.round(getVol("xs-vol-music") * 100)); }, []);
  // The sound keeps playing when this button remounts (e.g. a slide goes full screen) until the person switches it off.
  const pick = (id: SoundId) => { setCur(id); if (id === "off") { setBg(false); markManual(null); stopSound(); } else { if (bgOn()) setBg(true, id); else markManual(window.location.pathname); playSound(id); } setOpen(false); };
  return (<>
    <button type="button" onClick={() => setOpen(true)} aria-label={cur === "off" ? "Study sounds, off" : "Study sounds, on"} className={`grid size-10 place-items-center rounded-full shrink-0 ${cur === "off" ? "text-muted" : "text-info"} ${className}`}><Note on={cur !== "off"} /></button>
    {mounted && open && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Study sounds" onClick={() => setOpen(false)}>
      <div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left" }}>
        <h2 className="text-xl text-center">Study sounds</h2>
        <ul className="grid gap-2">{SOUNDS.map((s) => (<li key={s.id}><button type="button" onClick={() => pick(s.id)} className="w-full flex items-center justify-between rounded-2xl border-2 px-4 min-h-12 font-black" style={{ borderColor: cur === s.id ? "var(--color-info)" : "var(--color-line)", background: cur === s.id ? "color-mix(in srgb, var(--color-info) 12%, var(--color-paper))" : "var(--color-paper)", color: "var(--color-ink)" }}>{s.name}{cur === s.id && <span className="text-info">On</span>}</button></li>))}</ul>
        <div className="grid gap-1"><div className="flex items-center justify-between text-sm font-black"><span>Volume</span><span className="text-muted">{vol}%</span></div>
          <input type="range" min={0} max={100} step={5} value={vol} aria-label="Music volume" onChange={(e) => { const n = Number(e.target.value); setV(n); setVol("xs-vol-music", n / 100); applyStudyVolume(); applyMusicVolume(); }} className="w-full" /></div>
        <button type="button" onClick={() => setOpen(false)} className="w-full min-h-12 font-black text-muted">Close</button>
      </div></div>, document.body)}
  </>);
}
