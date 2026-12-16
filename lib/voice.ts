"use client";
/** Read-aloud using the device's built-in speech synthesis (free, works offline). Voice quality depends on the device. */
export const voiceSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const autoReadOn = () => { try { return localStorage.getItem("xs-voice") === "on"; } catch { return false; } };
const PREFER = [/natural/i, /neural/i, /aria|jenny|sonia|libby/i, /google uk english female/i, /google us english/i, /samantha|serena|karen|daniel/i, /english/i];
function pick(): SpeechSynthesisVoice | null {
  const vs = window.speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
  for (const re of PREFER) { const v = vs.find((x) => re.test(x.name)); if (v) return v; }
  return vs[0] ?? null;
}
export function stopSpeaking() { if (voiceSupported()) window.speechSynthesis.cancel(); }
export function speak(text: string, onEnd?: () => void) {
  if (!voiceSupported()) return;
  const s = window.speechSynthesis; s.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\s+/g, " ").trim());
  const v = pick(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
  u.rate = 0.96; u.pitch = 1;
  if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }
  s.speak(u);
}
