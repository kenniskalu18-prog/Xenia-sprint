"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { TRACKS, getTrack, setTrack, playTrack } from "@/lib/trackMusic";
import { applyStudyVolume, type SoundId } from "@/lib/studySound";
import { getVol, setVol } from "@/lib/prefs";

/** Choose the music for a page and set its volume. The same volume as the music setting. */
export function MusicMenu({ storageKey, onClose, onPick }: { storageKey: string; onClose: () => void; onPick?: (id: SoundId) => void }) {
  const [t, setT] = useState<SoundId>("calm"); const [v, setV] = useState(100);
  useEffect(() => { setT(getTrack(storageKey)); setV(Math.round(getVol("xs-vol-music") * 100)); }, [storageKey]);
  const pick = (id: SoundId) => { setT(id); setTrack(storageKey, id); playTrack(id); onPick?.(id); };
  return createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Choose music" onClick={onClose}>
    <div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left" }}>
      <h3 className="text-xl font-black text-center">Music</h3>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Type of music">{TRACKS.map((s) => (<button key={s.id} type="button" role="radio" aria-checked={t === s.id} onClick={() => pick(s.id)} className="rounded-2xl border-2 px-3 min-h-11 font-black text-sm" style={{ borderColor: t === s.id ? "var(--color-info)" : "var(--color-line)", background: t === s.id ? "color-mix(in srgb, var(--color-info) 12%, var(--color-paper))" : "var(--color-paper)" }}>{s.name}</button>))}</div>
      <div><div className="flex items-center justify-between"><span className="font-black">Volume</span><span className="text-sm font-black text-muted tabular-nums">{v}%</span></div>
        <input type="range" min={0} max={100} step={5} value={v} aria-label="Music volume" onChange={(e) => { const n = Number(e.target.value); setV(n); setVol("xs-vol-music", n / 100); applyStudyVolume(); }} className="w-full" /></div>
      <button type="button" className="btn btn-ok w-full" onClick={onClose}>DONE</button>
    </div></div>, document.body);
}
