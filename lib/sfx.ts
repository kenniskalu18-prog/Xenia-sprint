"use client";
/** Tiny synthesised sound effects (no audio files). Honour the "Sound effects" setting. */
let ctx: AudioContext | null = null;
export const sfxOn = () => { try { return localStorage.getItem("xs-sfx") !== "off"; } catch { return true; } };
function ac() {
  if (typeof window === "undefined") return null;
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return null;
  ctx ??= new C();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}
function tone(c: AudioContext, f0: number, t0: number, dur: number, type: OscillatorType = "sine", vol = 0.22, f1?: number) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function play(fn: (c: AudioContext, t: number) => void) { if (!sfxOn()) return; const c = ac(); if (c) { try { fn(c, c.currentTime + 0.01); } catch {} } }
export const sfx = {
  tap: () => play((c, t) => tone(c, 520, t, 0.06, "triangle", 0.12)),
  correct: () => play((c, t) => { tone(c, 659.25, t, 0.14, "triangle", 0.24); tone(c, 880, t + 0.1, 0.16, "triangle", 0.24); tone(c, 1318.5, t + 0.2, 0.3, "sine", 0.2); }),
  wrong: () => play((c, t) => { tone(c, 220, t, 0.28, "sawtooth", 0.16, 140); tone(c, 165, t + 0.1, 0.3, "square", 0.08, 100); }),
  finish: () => play((c, t) => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(c, f, t + i * 0.1, 0.32, "triangle", 0.22))),
  badge: () => play((c, t) => [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => tone(c, f, t + i * 0.12, 0.4, "sine", 0.22))),
};
