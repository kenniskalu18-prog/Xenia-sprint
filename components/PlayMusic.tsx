"use client";
import { useEffect, useState } from "react";
import { startAmbient, stopAmbient } from "@/lib/ambient";

/** A play-music button for pages where you study quietly, such as the atlas. Music stops when you leave. */
export function PlayMusic() {
  const [on, setOn] = useState(false);
  const KEY = "xs-atlas-music";
  // Plays by default. If you switch it off, it stays off next time. If you leave it on, it plays on the next visit too.
  useEffect(() => {
    let want = true; try { want = localStorage.getItem(KEY) !== "off"; } catch { /* default on */ }
    setOn(want);
    if (!want) return;
    startAmbient(true);
    // Browsers only allow sound after a tap, so start on the first touch if it was blocked.
    const first = () => startAmbient(true);
    window.addEventListener("pointerdown", first, { once: true });
    return () => window.removeEventListener("pointerdown", first);
  }, []);
  useEffect(() => () => stopAmbient(), []);
  const flip = () => { const next = !on; setOn(next); try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* ignore */ } if (next) startAmbient(true); else stopAmbient(); };
  return (<button type="button" onClick={flip} aria-pressed={on} aria-label={on ? "Stop music" : "Play music"} className="btn grid !min-h-11 !w-11 place-items-center !p-0 !rounded-full"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />{on && <path d="M3 3l18 18" />}</svg></button>);
}
