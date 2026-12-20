"use client";
/** Study sounds made in the browser (no files): calm pads, rain, ocean, focus hum, wind, night. Pauses itself while any video or audio plays. */
import { startAmbient, stopAmbient } from "@/lib/ambient";
import { getVol } from "@/lib/prefs";

export const SOUNDS = [
  { id: "off", name: "Off" }, { id: "calm", name: "Calm pads" }, { id: "rain", name: "Rain" }, { id: "ocean", name: "Ocean waves" },
  { id: "focus", name: "Focus hum" }, { id: "wind", name: "Soft wind" }, { id: "night", name: "Night crickets" },
] as const;
export type SoundId = (typeof SOUNDS)[number]["id"];
const KEY = "xs-study-sound";
export const getSound = (): SoundId => { try { const v = localStorage.getItem(KEY) as SoundId | null; return SOUNDS.some((s) => s.id === v) ? v! : "off"; } catch { return "off"; } };
export const setSoundPref = (id: SoundId) => { try { localStorage.setItem(KEY, id); } catch { /* ignore */ } };

let ctx: AudioContext | null = null, out: GainNode | null = null, stopFns: (() => void)[] = [], active: SoundId = "off", held = false;

function noise(c: AudioContext, kind: "white" | "brown") {
  const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; if (kind === "white") d[i] = w; else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } }
  const s = c.createBufferSource(); s.buffer = buf; s.loop = true; return s;
}
function lfo(c: AudioContext, rate: number, depth: number, target: AudioParam) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(target); o.start(); stopFns.push(() => { try { o.stop(); } catch { /* done */ } }); }

function make(id: SoundId) {
  const c = ctx!; const lp = c.createBiquadFilter(); lp.connect(out!);
  if (id === "rain") { const n = noise(c, "white"); lp.type = "bandpass"; lp.frequency.value = 3200; lp.Q.value = 0.5; const g = c.createGain(); g.gain.value = 0.35; n.connect(g).connect(lp); n.start(); stopFns.push(() => n.stop()); }
  if (id === "ocean") { const n = noise(c, "brown"); lp.type = "lowpass"; lp.frequency.value = 700; const g = c.createGain(); g.gain.value = 0.5; n.connect(g).connect(lp); lfo(c, 0.1, 0.35, g.gain); lfo(c, 0.07, 220, lp.frequency); n.start(); stopFns.push(() => n.stop()); }
  if (id === "wind") { const n = noise(c, "white"); lp.type = "bandpass"; lp.frequency.value = 500; lp.Q.value = 1.2; const g = c.createGain(); g.gain.value = 0.22; n.connect(g).connect(lp); lfo(c, 0.12, 260, lp.frequency); lfo(c, 0.09, 0.1, g.gain); n.start(); stopFns.push(() => n.stop()); }
  if (id === "focus") { const n = noise(c, "brown"); lp.type = "lowpass"; lp.frequency.value = 420; const g = c.createGain(); g.gain.value = 0.55; n.connect(g).connect(lp); n.start(); stopFns.push(() => n.stop());
    for (const f of [110, 165]) { const o = c.createOscillator(), og = c.createGain(); o.type = "sine"; o.frequency.value = f; og.gain.value = 0.05; o.connect(og).connect(lp); o.start(); stopFns.push(() => { try { o.stop(); } catch { /* done */ } }); } }
  if (id === "night") { const n = noise(c, "brown"); lp.type = "lowpass"; lp.frequency.value = 300; const g = c.createGain(); g.gain.value = 0.25; n.connect(g).connect(lp); n.start(); stopFns.push(() => n.stop());
    const t = setInterval(() => { if (!ctx || held) return; const o = c.createOscillator(), og = c.createGain(); o.type = "sine"; o.frequency.value = 4300 + Math.random() * 300; og.gain.value = 0; o.connect(og).connect(out!); const now = c.currentTime;
      for (let k = 0; k < 3; k++) { og.gain.setValueAtTime(0.0001, now + k * 0.09); og.gain.linearRampToValueAtTime(0.03, now + k * 0.09 + 0.02); og.gain.linearRampToValueAtTime(0.0001, now + k * 0.09 + 0.06); } o.start(now); o.stop(now + 0.4); }, 900); stopFns.push(() => clearInterval(t)); }
}

export function playSound(id: SoundId) {
  teardown(); active = id; setSoundPref(id);
  if (id === "off") return;
  if (id === "calm") { if (!held) startAmbient(true); return; }
  if (typeof window === "undefined") return;
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!C) return;
  try { ctx ??= new C(); if (ctx.state === "suspended") void ctx.resume(); out = ctx.createGain(); out.gain.value = 0.0001; out.connect(ctx.destination); make(id); if (!held) out.gain.setTargetAtTime(0.7 * Math.max(0.02, getVol("xs-vol-music")), ctx.currentTime, 0.8); } catch { /* audio unavailable */ }
}
function teardown() {
  stopAmbient();
  if (out && ctx) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25); }
  const fns = stopFns, o = out; stopFns = []; out = null;
  setTimeout(() => { fns.forEach((f) => f()); try { o?.disconnect(); } catch { /* done */ } }, 600);
}
export const stopSound = () => { active = "off"; teardown(); };
export const currentSound = () => active;

/** Called while a video or audio element plays: mute the study sound; bring it back when they all stop. */
export function holdForMedia(on: boolean) {
  held = on;
  if (active === "calm") { if (on) stopAmbient(); else startAmbient(true); return; }
  if (out && ctx) out.gain.setTargetAtTime(on ? 0.0001 : 0.7 * Math.max(0.02, getVol("xs-vol-music")), ctx.currentTime, 0.3);
}

/** Apply the music volume to the study sound that is playing now. */
export function applyStudyVolume() { if (out && ctx && !held) out.gain.setTargetAtTime(0.7 * Math.max(0.02, getVol("xs-vol-music")), ctx.currentTime, 0.1); }

/** Background music: one master switch (off by default) and a chosen type. On = plays on every screen. */
const BG = "xs-bgmusic", BGT = "xs-bgmusic-type";
export const bgOn = () => { try { return localStorage.getItem(BG) === "on"; } catch { return false; } };
export const bgType = (): SoundId => { try { const v = localStorage.getItem(BGT) as SoundId | null; return SOUNDS.some((s) => s.id === v && s.id !== "off") ? v! : "calm"; } catch { return "calm"; } };
export function setBg(on: boolean, type?: SoundId) {
  try { localStorage.setItem(BG, on ? "on" : "off"); if (type && type !== "off") localStorage.setItem(BGT, type); } catch { /* ignore */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event("xs-bg-change"));
}

/** A sound picked by hand inside a reader or lesson belongs to that screen: it stops when the person leaves it. Background music (the Settings switch) is not affected. */
let manualPath: string | null = null;
export const markManual = (path: string | null) => { manualPath = path; };
export const manualFor = () => manualPath;
