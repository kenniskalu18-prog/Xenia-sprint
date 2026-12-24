"use client";
import { useEffect, useRef, useState } from "react";

type Res = { isFinal: boolean; 0: { transcript: string } };
type Rec = { continuous: boolean; interimResults: boolean; lang: string; start: () => void; stop: () => void; abort: () => void;
  onresult: ((e: { results: ArrayLike<Res> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

/** Speech to text into a plain answer box: what is said is added after what is already there. */
export function useDictation(value: string, onChange: (v: string) => void, off: boolean) {
  const [on, setOn] = useState(false); const [msg, setMsg] = useState("");
  const rec = useRef<Rec | null>(null); const want = useRef(false); const text = useRef(value); text.current = value;
  const stop = () => { want.current = false; const r = rec.current; rec.current = null; if (r) { r.onresult = r.onend = r.onerror = null; try { r.abort(); } catch { /* ignore */ } } setOn(false); };
  const begin = () => {
    const W = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const C = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!C) { setMsg("Speaking is not supported in this browser. Please type."); setOn(false); return; }
    const r = new C(); r.continuous = true; r.interimResults = true; r.lang = "en-GB"; rec.current = r;
    const before = text.current.trim();
    r.onresult = (e) => {
      // Some phones send each result again with new words on the end: keep only the longest of those.
      const said: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const t = e.results[i][0].transcript.trim(); if (!t) continue;
        const last = said[said.length - 1];
        if (last && t.toLowerCase().startsWith(last.toLowerCase())) said[said.length - 1] = t; else said.push(t);
      }
      onChange([before, said.join(" ")].filter(Boolean).join(" "));
    };
    r.onerror = (e) => { if (e.error === "not-allowed") { stop(); setMsg("Allow the microphone to speak your answer."); } };
    r.onend = () => { if (rec.current !== r) return; if (want.current) setTimeout(() => { if (want.current && rec.current === r) begin(); }, 250); else setOn(false); };
    try { r.start(); } catch { /* already running */ }
  };
  const toggle = () => { if (on) { stop(); return; } setMsg(""); want.current = true; setOn(true); begin(); };
  useEffect(() => { if (off) stop(); }, [off]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => stop, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { on, msg, toggle, stop };
}
