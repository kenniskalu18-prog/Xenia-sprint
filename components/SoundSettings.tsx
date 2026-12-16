"use client";
import { useEffect, useState } from "react";
import { sfx } from "@/lib/sfx";

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-4 text-left">
      <span><span className="block font-black">{label}</span><span className="block text-xs text-muted font-semibold">{hint}</span></span>
      <span className={`tgl ${on ? "is-on" : ""}`} aria-hidden><i /></span>
    </button>);
}
/** Sound effects + read-aloud switches. Saved on this device. */
export function SoundSettings() {
  const [fx, setFx] = useState(true);
  useEffect(() => { try { setFx(localStorage.getItem("xs-sfx") !== "off"); } catch {} }, []);
  return (
    <div className="space-y-4">
      <Toggle on={fx} label="Sound effects" hint="Chimes when you answer, finish a lesson or earn a badge." onChange={(v) => { setFx(v); try { localStorage.setItem("xs-sfx", v ? "on" : "off"); } catch {} if (v) sfx.correct(); }} />
    </div>);
}
