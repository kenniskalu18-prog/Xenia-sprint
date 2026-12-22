"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SOUNDS, applyStudyVolume, type SoundId } from "@/lib/studySound";
import { applyMusicVolume } from "@/lib/ambient";
import { getTrack, setTrack, playTrack, stopTrack } from "@/lib/trackMusic";
import { getVol, setVol } from "@/lib/prefs";

const Note = ({ on }: { on: boolean }) => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
  <path d="M9 18V5l11-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" />{!on && <path d="M3 3l18 18" />}</svg>);

/** One music button, the same as in lessons: tap it to pick the music (or Off) and set the volume. */
export function MusicButton({ storageKey, on, onChange, className = "" }: { storageKey: string; on: boolean; onChange: (on: boolean) => void; className?: string }) {
  const [open, setOpen] = useState(false); const [mounted, setMounted] = useState(false);
  const [t, setT] = useState<SoundId>("calm"); const [v, setV] = useState(100);
  useEffect(() => { setMounted(true); setT(getTrack(storageKey)); setV(Math.round(getVol("xs-vol-music") * 100)); }, [storageKey]);
  const cur: SoundId = on ? t : "off";
  const pick = (id: SoundId) => {
    if (id === "off") { stopTrack(); onChange(false); }
    else { setT(id); setTrack(storageKey, id); playTrack(id); onChange(true); }
    setOpen(false);
  };
  return (<>
    <button type="button" onClick={() => setOpen(true)} aria-label={on ? "Music, on" : "Music, off"} className={`grid size-11 place-items-center rounded-full border-2 border-line bg-paper active:scale-95 shrink-0 ${on ? "text-info" : "text-muted"} ${className}`}><Note on={on} /></button>
    {mounted && open && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Music" onClick={() => setOpen(false)}>
      <div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left" }}>
        <h2 className="text-xl text-center">Music</h2>
        <ul className="grid gap-2">{SOUNDS.map((s) => (<li key={s.id}><button type="button" onClick={() => pick(s.id)} className="w-full flex items-center justify-between rounded-2xl border-2 px-4 min-h-12 font-black" style={{ borderColor: cur === s.id ? "var(--color-info)" : "var(--color-line)", background: cur === s.id ? "color-mix(in srgb, var(--color-info) 12%, var(--color-paper))" : "var(--color-paper)" }}>{s.name}{cur === s.id && <span className="text-info" aria-hidden>&#10003;</span>}</button></li>))}</ul>
        <div className="grid gap-1"><div className="flex items-center justify-between text-sm font-black"><span>Volume</span><span className="text-muted">{v}%</span></div>
          <input type="range" min={0} max={100} step={5} value={v} aria-label="Music volume" onChange={(e) => { const n = Number(e.target.value); setV(n); setVol("xs-vol-music", n / 100); applyStudyVolume(); applyMusicVolume(); }} className="w-full" /></div>
        <button type="button" onClick={() => setOpen(false)} className="w-full min-h-12 font-black text-muted">Close</button>
      </div></div>, document.body)}
  </>);
}
