"use client";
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
export function startAmbient() {
  if (!musicOn() || typeof window === "undefined" || timer) return;
  const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!C) return;
  try {
    ctx ??= new C(); if (ctx.state === "suspended") void ctx.resume();
    if (!master) build(ctx);
    master!.gain.cancelScheduledValues(ctx.currentTime); master!.gain.setTargetAtTime(0.9, ctx.currentTime, 1.2);
    const tick = () => { if (!ctx) return; const ch = CHORDS[step % CHORDS.length]; chord(ctx, ch); step++; setTimeout(() => ctx && bell(ctx, ch), 1500); setTimeout(() => ctx && bell(ctx, ch), 4200); };
    tick(); timer = setInterval(tick, 8000);
  } catch { /* audio unavailable */ }
}
export function stopAmbient() {
  if (timer) { clearInterval(timer); timer = null; }
  if (!ctx || !master) return;
  const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0.0001, t, 0.4);
  const old = voices; voices = []; setTimeout(() => { for (const o of old) { try { o.stop(); } catch { /* done */ } } }, 2000);
}
