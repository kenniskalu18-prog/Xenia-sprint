"use client";
import { getVol } from "@/lib/prefs";
/** Soft ambient pad and a few bell notes, synthesised in the browser (no audio file). Starts and stops with a fade. */
export const musicOn = () => { try { return localStorage.getItem("xs-music") !== "off"; } catch { return true; } };
const CHORDS = [[261.63, 329.63, 392, 493.88], [220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 392]];
let ctx: AudioContext | null = null, master: GainNode | null = null, timer: ReturnType<typeof setInterval> | null = null, voices: OscillatorNode[] = [], step = 0;

function build(c: AudioContext) {
  master = c.createGain(); master.gain.value = 0.0001;
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 0.3;
  master.connect(lp).connect(c.destination);
}
function chord(c: AudioContext, notes: number[]) {
  const old = voices; voices = [];
  const t = c.currentTime;
  for (const o of old) { try { (o as OscillatorNode & { _g?: GainNode })._g?.gain.setTargetAtTime(0.0001, t, 1.6); o.stop(t + 6); } catch { /* done */ } }
  for (const f of notes) for (const d of [-4, 4]) {
    const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = f; o.detune.value = d;
    g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(0.06, t, 1.8);
    o.connect(g).connect(master!); o.start(t); (o as OscillatorNode & { _g?: GainNode })._g = g; voices.push(o);
  }
}
function bell(c: AudioContext, notes: number[]) {
  const f = notes[Math.floor(Math.random() * notes.length)] * 2, t = c.currentTime + 0.05;
  const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
  o.connect(g).connect(master!); o.start(t); o.stop(t + 2.5);
}
/** Apply a new music volume at once to whatever is playing. */
export function applyMusicVolume() { if (!ctx) return; const v = getVol("xs-vol-music"), t = ctx.currentTime; try { if (master && timer) { master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(Math.max(0.0001, 0.9 * v), t, 0.1); } if (gMaster && gTimer) { gMaster.gain.cancelScheduledValues(t); gMaster.gain.setTargetAtTime(Math.max(0.0001, 0.55 * v), t, 0.1); } } catch { /* ignore */ } }
export function startAmbient(force = false) {
  if ((!force && !musicOn()) || typeof window === "undefined" || timer) return;
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!C) return;
  try {
    ctx ??= new C(); if (ctx.state === "suspended") void ctx.resume();
    if (!master) build(ctx);
    master!.gain.cancelScheduledValues(ctx.currentTime); master!.gain.setTargetAtTime(Math.max(0.0001, 0.9 * getVol("xs-vol-music")), ctx.currentTime, 1.2);
    const tick = () => { if (!ctx) return; const ch = CHORDS[step % CHORDS.length]; chord(ctx, ch); step++; setTimeout(() => ctx && bell(ctx, ch), 1500); setTimeout(() => ctx && bell(ctx, ch), 4200); };
    tick(); timer = setInterval(tick, 8000);
  } catch { /* audio unavailable */ }
}
/** Call from a tap so phones allow sound later (they only unlock audio inside a user gesture). */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!C) return;
  try { ctx ??= new C(); if (ctx.state === "suspended") void ctx.resume(); } catch { /* audio unavailable */ }
}
export function stopAmbient() {
  if (timer) { clearInterval(timer); timer = null; }
  if (!ctx || !master) return;
  const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.0001, t, 0.4);
  const old = voices; voices = []; setTimeout(() => { for (const o of old) { try { o.stop(); } catch { /* done */ } } }, 2000);
}

// ---- Game music: a light, steady loop for lobby games (bass, a bouncing arpeggio and a soft tick). Synthesised, no audio file.
const G_BASS = [130.81, 130.81, 98, 110, 87.31, 87.31, 98, 98];
const G_ARP = [[523.25, 659.25, 783.99], [523.25, 659.25, 783.99], [392, 493.88, 587.33], [440, 523.25, 659.25], [349.23, 440, 523.25], [349.23, 440, 523.25], [392, 493.88, 587.33], [392, 493.88, 587.33]];
let gTimer: ReturnType<typeof setInterval> | null = null, gMaster: GainNode | null = null, gStep = 0;
function gNote(c: AudioContext, f: number, t: number, dur: number, type: OscillatorType, vol: number) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(gMaster!); o.start(t); o.stop(t + dur + 0.03);
}
export function startGameMusic() {
  if (!musicOn() || typeof window === "undefined" || gTimer) return;
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!C) return;
  try {
    ctx ??= new C(); if (ctx.state === "suspended") void ctx.resume();
    if (!gMaster) { gMaster = ctx.createGain(); gMaster.gain.value = 0.0001; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400; gMaster.connect(lp).connect(ctx.destination); }
    gMaster.gain.cancelScheduledValues(ctx.currentTime); gMaster.gain.setTargetAtTime(Math.max(0.0001, 0.55 * getVol("xs-vol-music")), ctx.currentTime, 0.4);
    gTimer = setInterval(() => {
      if (!ctx || !gMaster) return; const t = ctx.currentTime + 0.04, k = gStep++, bar = Math.floor(k / 2) % 8;
      if (k % 2 === 0) gNote(ctx, G_BASS[bar], t, 0.36, "triangle", 0.16);
      gNote(ctx, G_ARP[bar][k % 3] * (k % 4 === 3 ? 2 : 1), t, 0.16, "square", 0.028);
      if (k % 2 === 1) gNote(ctx, 6000, t, 0.03, "square", 0.01);
    }, 250);
  } catch { /* audio unavailable */ }
}
export function stopGameMusic() {
  if (gTimer) { clearInterval(gTimer); gTimer = null; }
  if (ctx && gMaster) { const t = ctx.currentTime; gMaster.gain.cancelScheduledValues(t); gMaster.gain.setTargetAtTime(0.0001, t, 0.15); }
}
