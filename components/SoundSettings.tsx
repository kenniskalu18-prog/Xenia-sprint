"use client";
import { useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";
import { prefOn, setPref, haptic, getVol, setVol, type PrefKey } from "@/lib/prefs";
import { applyMusicVolume } from "@/lib/ambient";
import { SOUNDS, bgOn, bgType, playSound, setBg, stopSound, type SoundId } from "@/lib/studySound";

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} title={hint} onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-4 text-left py-3.5 border-t-2 border-line first:border-t-0">
      <span className="font-black">{label}</span>
      <span className={`tgl ${on ? "is-on" : ""}`} aria-hidden><i /></span>
    </button>);
}
const ROWS: { k: PrefKey; label: string; hint: string }[] = [
  { k: "xs-sfx", label: "Sound effects", hint: "Chimes when you answer, finish a lesson or earn a badge." },
  { k: "xs-anim", label: "Animations", hint: "Moving mascots, pop-ups and celebrations. Off keeps screens still." },
  { k: "xs-cheer", label: "Motivational messages", hint: "Short encouragement after each answer." },
  { k: "xs-music", label: "Game music", hint: "Music in multiplayer lobbies and games." },
  { k: "xs-snow", label: "Seasonal effects", hint: "Snow on the map in December and early January." },
  { k: "xs-events", label: "Post-lesson event screens", hint: "The finish screen, XP claim and daily streak screen after a lesson." },
];
function Slider({ label, k, onSet }: { label: string; k: "xs-vol-sfx" | "xs-vol-music"; onSet: () => void }) {
  const [v, setV] = useState(100);
  useEffect(() => { setV(Math.round(getVol(k) * 100)); }, [k]);
  return (<div className="py-3.5 border-t-2 border-line"><div className="flex items-center justify-between"><span className="font-black">{label}</span><span className="text-sm font-black text-muted tabular-nums">{v}%</span></div>
    <input type="range" min={0} max={100} step={5} value={v} aria-label={label} onChange={(e) => { const n = Number(e.target.value); setV(n); setVol(k, n / 100); applyMusicVolume(); }} onPointerUp={onSet} onKeyUp={onSet} className="mt-2 w-full" style={{ accentColor: "var(--color-info)" }} /></div>);
}
function BgMusic() {
  const [on, setOn] = useState(false); const [t, setT] = useState<SoundId>("calm");
  useEffect(() => { setOn(bgOn()); setT(bgType()); }, []);
  const tog = (x: boolean) => { setOn(x); setBg(x, t); if (!x) stopSound(); };
  const pick = (id: SoundId) => { setT(id); setBg(on, id); if (on) playSound(id); };
  return (<div className="pb-1">
    <Toggle on={on} onChange={tog} label="Background music" hint="Plays everywhere in the app. When off, music only plays softly while a lesson card is open on the map." />
    <div className="grid grid-cols-2 gap-2 pb-3.5" role="radiogroup" aria-label="Type of music">
      {SOUNDS.filter((s) => s.id !== "off").map((s) => (<button key={s.id} type="button" role="radio" aria-checked={t === s.id} onClick={() => pick(s.id)} className="rounded-2xl border-2 px-3 min-h-11 font-black text-sm text-left"
        style={{ borderColor: t === s.id ? "var(--color-info)" : "var(--color-line)", background: t === s.id ? "color-mix(in srgb, var(--color-info) 12%, var(--color-paper))" : "var(--color-paper)", color: "var(--color-ink)" }}>{s.name}</button>))}
    </div></div>);
}
/** Lesson-experience switches. Saved on this device. */
export function SoundSettings() {
  const [v, setV] = useState<Record<string, boolean>>({});
  useEffect(() => { setV(Object.fromEntries(ROWS.map((r) => [r.k, prefOn(r.k)]))); }, []);
  return (
    <div className="-my-1">
      <Slider label="Sound effects volume" k="xs-vol-sfx" onSet={() => sfx.correct()} />
      <Slider label="Music volume" k="xs-vol-music" onSet={() => {}} />
      <BgMusic />
      {ROWS.map((r) => <Toggle key={r.k} on={v[r.k] ?? true} label={r.label} hint={r.hint} onChange={(x) => { setV((p) => ({ ...p, [r.k]: x })); setPref(r.k, x); if (x && r.k === "xs-sfx") sfx.correct(); if (x && r.k === "xs-haptic") haptic(30); }} />)}
    </div>);
}
