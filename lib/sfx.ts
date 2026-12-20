"use client";
import { haptic, getVol } from "@/lib/prefs";
/** Tiny synthesised sound effects (no audio files). Honour the "Sound effects" setting. */
let ctx: AudioContext | null = null;
let lastBuzz = 0;
function buzz() { const n = Date.now(); if (n - lastBuzz < 150) return; lastBuzz = n; haptic(10); }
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
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * getVol("xs-vol-sfx")), t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
function play(fn: (c: AudioContext, t: number) => void) { buzz(); if (!sfxOn()) return; const c = ac(); if (c) { try { fn(c, c.currentTime + 0.01); } catch {} } }
/** A struck-bell note: a sine fundamental with two inharmonic partials that fade at different speeds. */
function bell(c: AudioContext, f: number, t: number, vol = 0.2, len = 1.1) {
  tone(c, f, t, len, "sine", vol);
  tone(c, f * 2.76, t, len * 0.55, "sine", vol * 0.35);
  tone(c, f * 5.4, t, len * 0.28, "sine", vol * 0.14);
}
export const sfx = {
  // A short bubble pop: one quick upward sweep.
  pop: () => play((c, t) => { tone(c, 320, t, 0.09, "sine", 0.28, 900); }),
  tap: () => {},
  correct: () => play((c, t) => { bell(c, 1318.5, t, 0.2, 1.0); bell(c, 1975.5, t + 0.11, 0.2, 1.3); }),
  wrong: () => play((c, t) => { tone(c, 220, t, 0.28, "sawtooth", 0.16, 140); tone(c, 165, t + 0.1, 0.3, "square", 0.08, 100); }),
  finish: () => play((c, t) => [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(c, f, t + i * 0.1, 0.32, "triangle", 0.22))),
  // Big win: two bright "pom pom" hits, then a rising run.
  win: () => play((c, t) => { [523.25, 659.25].forEach((f, i) => { tone(c, f, t + i * 0.22, 0.3, "triangle", 0.3); tone(c, f / 2, t + i * 0.22, 0.3, "sine", 0.2); }); [783.99, 987.77, 1174.66, 1567.98, 2093].forEach((f, i) => tone(c, f, t + 0.55 + i * 0.1, 0.45, "triangle", 0.24)); }),
  // Something new opens: level, chest, prize.
  unlock: () => play((c, t) => { [392, 523.25, 659.25].forEach((f, i) => tone(c, f, t + i * 0.12, 0.26, "square", 0.12)); bell(c, 1318.5, t + 0.4, 0.22, 1.2); bell(c, 1760, t + 0.5, 0.2, 1.3); }),
  // A run of right answers.
  streak: () => play((c, t) => [880, 1108.7, 1318.5].forEach((f, i) => tone(c, f, t + i * 0.07, 0.2, "sine", 0.22))),
  // A hard hit for a spotlight moment.
  boom: () => play((c, t) => { tone(c, 110, t, 0.35, "sine", 0.4, 40); tone(c, 70, t, 0.4, "triangle", 0.3, 35); }),
  // A new notification arrived: two soft rising chimes.
  notify: () => play((c, t) => { bell(c, 1046.5, t, 0.18, 0.9); bell(c, 1568, t + 0.13, 0.22, 1.0); }),
  // A short brass fanfare for anything unlocked: three quick notes, then a held high one with a bell on top.
  fanfare: () => play((c, t) => { [523.25, 523.25, 523.25].forEach((f, i) => { tone(c, f, t + i * 0.13, 0.12, "sawtooth", 0.1); tone(c, f * 2, t + i * 0.13, 0.12, "square", 0.04); }); tone(c, 659.25, t + 0.42, 0.55, "sawtooth", 0.11); tone(c, 783.99, t + 0.42, 0.55, "sawtooth", 0.09); tone(c, 1046.5, t + 0.42, 0.6, "square", 0.05); bell(c, 1568, t + 0.5, 0.2, 1.2); }),
  badge: () => play((c, t) => [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => tone(c, f, t + i * 0.12, 0.4, "sine", 0.22))),
};
