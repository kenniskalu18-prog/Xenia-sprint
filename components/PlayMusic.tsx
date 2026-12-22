"use client";
import { useEffect, useState } from "react";
import { getTrack, playTrack, stopTrack } from "@/lib/trackMusic";
import { MusicMenu } from "@/components/MusicMenu";

const KEY = "xs-atlas-music"; const TRACK = "xs-atlas-track";
const NOTE = "M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM19 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z";
/** Music for quiet study pages such as the atlas. Plays by default, remembers if you switch it off, and lets you pick the music and volume. */
export function PlayMusic() {
  const [on, setOn] = useState(false); const [menu, setMenu] = useState(false);
  useEffect(() => {
    let want = true; try { want = localStorage.getItem(KEY) !== "off"; } catch { /* default on */ }
    setOn(want);
    if (!want) return;
    playTrack(getTrack(TRACK));
    const first = () => playTrack(getTrack(TRACK));
    window.addEventListener("pointerdown", first, { once: true });
    return () => window.removeEventListener("pointerdown", first);
  }, []);
  useEffect(() => () => stopTrack(), []);
  const flip = () => { const next = !on; setOn(next); try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* ignore */ } if (next) playTrack(getTrack(TRACK)); else stopTrack(); };
  const ic = (off: boolean) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={NOTE} />{off && <path d="M3 3l18 18" />}</svg>;
  return (<div className="flex gap-2">
    <button type="button" onClick={flip} aria-pressed={on} aria-label={on ? "Stop music" : "Play music"} className="btn grid !min-h-11 !w-11 place-items-center !p-0 !rounded-full">{ic(!on)}</button>
    <button type="button" onClick={() => setMenu(true)} aria-label="Choose music and volume" className="btn grid !min-h-11 !w-11 place-items-center !p-0 !rounded-full"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg></button>
    {menu && <MusicMenu storageKey={TRACK} onClose={() => setMenu(false)} onPick={() => { if (!on) { setOn(true); try { localStorage.setItem(KEY, "on"); } catch { /* ignore */ } } }} />}
  </div>);
}
