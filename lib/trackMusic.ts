"use client";
import { SOUNDS, getSound, playSound, setSoundPref, stopSound, type SoundId } from "@/lib/studySound";

export const TRACKS = SOUNDS.filter((s) => s.id !== "off");
export const getTrack = (key: string): SoundId => { try { const v = localStorage.getItem(key) as SoundId | null; return TRACKS.some((s) => s.id === v) ? v! : "calm"; } catch { return "calm"; } };
export const setTrack = (key: string, id: SoundId) => { try { localStorage.setItem(key, id); } catch { /* ignore */ } };
/** Play a track for a page (atlas, lobby) without changing the study sound you chose in settings. */
export function playTrack(id: SoundId) { const prev = getSound(); playSound(id); setSoundPref(prev); }
export const stopTrack = () => stopSound();
