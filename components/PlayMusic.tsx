"use client";
import { useEffect, useState } from "react";
import { getTrack, playTrack, stopTrack } from "@/lib/trackMusic";
import { MusicButton } from "@/components/MusicMenu";

const KEY = "xs-atlas-music"; const TRACK = "xs-atlas-track";
/** Music for the atlas. Plays by default, remembers if you switch it off, and one button gives the music list and volume. */
export function PlayMusic() {
  const [on, setOn] = useState(true);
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
  return <MusicButton storageKey={TRACK} on={on} onChange={(v) => { setOn(v); try { localStorage.setItem(KEY, v ? "on" : "off"); } catch { /* ignore */ } }} />;
}
