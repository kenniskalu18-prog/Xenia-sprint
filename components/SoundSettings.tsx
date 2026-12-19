"use client";
import { useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";
import { prefOn, setPref, haptic, type PrefKey } from "@/lib/prefs";

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-4 text-left">
      <span><span className="block font-black">{label}</span><span className="block text-xs text-muted font-semibold">{hint}</span></span>
      <span className={`tgl ${on ? "is-on" : ""}`} aria-hidden><i /></span>
    </button>);
}
const ROWS: { k: PrefKey; label: string; hint: string }[] = [
  { k: "xs-sfx", label: "Sound effects", hint: "Chimes when you answer, finish a lesson or earn a badge." },
  { k: "xs-haptic", label: "Haptic feedback", hint: "A short buzz on phones that support it." },
  { k: "xs-anim", label: "Animations", hint: "Moving mascots, pop-ups and celebrations. Off keeps screens still." },
  { k: "xs-cheer", label: "Motivational messages", hint: "Short encouragement after each answer." },
  { k: "xs-music", label: "Ambient music", hint: "Soft background music while a lesson card is open on the map." },
  { k: "xs-snow", label: "Seasonal effects", hint: "Snow on the map in December and early January." },
  { k: "xs-events", label: "Post-lesson event screens", hint: "The finish screen, XP claim and daily streak screen after a lesson." },
];
/** Lesson-experience switches. Saved on this device. */
export function SoundSettings() {
  const [v, setV] = useState<Record<string, boolean>>({});
  useEffect(() => { setV(Object.fromEntries(ROWS.map((r) => [r.k, prefOn(r.k)]))); }, []);
  return (
    <div className="space-y-4">
      {ROWS.map((r) => <Toggle key={r.k} on={v[r.k] ?? true} label={r.label} hint={r.hint} onChange={(x) => { setV((p) => ({ ...p, [r.k]: x })); setPref(r.k, x); if (x && r.k === "xs-sfx") sfx.correct(); if (x && r.k === "xs-haptic") haptic(30); }} />)}
    </div>);
}
