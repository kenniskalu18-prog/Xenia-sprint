"use client";
import { StudySound } from "@/components/StudySound";
import { useMemo, useState } from "react";
import type { DiagramCard } from "@/components/DiagramDeck";
import type { Card } from "@/components/Sections";
import { Swipe } from "@/components/Swipe";
import { ZoomBox } from "@/components/ZoomBox";

type Item = { t: "d"; d: DiagramCard } | { t: "c"; c: Card };

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const Arrow = ({ dir }: { dir: "l" | "r" }) => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={dir === "l" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg>);

/** Every diagram and every flashcard of a lesson as one shuffled deck, so pictures and words come up together. */
export function MixDeck({ diagrams, cards, tone }: { diagrams: DiagramCard[]; cards: Card[]; tone: string }) {
  const [seed, setSeed] = useState(1);
  const items = useMemo<Item[]>(() => {
    const all: Item[] = [...diagrams.map((d) => ({ t: "d" as const, d })), ...cards.map((c) => ({ t: "c" as const, c }))];
    return all.map((it) => ({ it, k: hash(`${seed}:${it.t === "d" ? it.d.id : it.c.id}`) })).sort((a, b) => a.k - b.k).map((x) => x.it);
  }, [diagrams, cards, seed]);
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const it = items[i];
  if (!it) return null;
  const go = (d: number) => { setFlip(false); setI((x) => (x + d + items.length) % items.length); };
  return (<div className="space-y-3">
    <div className="flex items-center gap-2"><div className="fc-bar flex-1"><span style={{ width: `${((i + 1) / items.length) * 100}%` }} /></div><StudySound /></div>
    <Swipe onNext={() => go(1)} onPrev={() => go(-1)}>
    {it.t === "d" ? (
      <div className="block w-full rounded-2xl border-2 border-line bg-paper p-2 text-left" style={{ borderTop: `6px solid ${tone}` }}>
        <ZoomBox onTap={() => setFlip((f) => !f)} className="rounded-xl bg-paper">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={`${it.d.id}-${flip}`} src={`/media/${flip ? it.d.labeled : it.d.unlabeled}`} alt={it.d.title} draggable={false} className="block w-full bg-paper" style={{ height: "min(56vh, 420px)", objectFit: "contain", animation: "xsflip .25s ease" }} />
        </ZoomBox>
        <button type="button" onClick={() => setFlip((f) => !f)} className="mt-2 block w-full text-center"><span className="block text-sm font-black truncate">{it.d.title}</span>
        <span className="block text-xs font-bold text-muted">{flip ? "Labelled" : "Lettered"} · tap the picture or here to {flip ? "hide" : "show"} labels · pinch or double-tap to zoom</span></button>
      </div>
    ) : (
      <div role="button" tabIndex={0} className={`fc-card ${flip ? "flip" : ""}`} onClick={() => setFlip((f) => !f)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setFlip((f) => !f); }} aria-label={flip ? "Show the question" : "Show the answer"}>
        <span className="fc-face fc-front"><span className="fc-tag">Question</span>{it.c.image && /* eslint-disable-next-line @next/next/no-img-element */ <ZoomBox className="fc-zoom" onTap={() => setFlip((f) => !f)}><img src={`/media/${it.c.image}`} alt="" loading="lazy" draggable={false} /></ZoomBox>}<span className="fc-text">{it.c.front}</span><span className="fc-hint">Tap to flip</span></span>
        <span className="fc-face fc-back"><span className="fc-tag">Answer</span>{it.c.image_back && /* eslint-disable-next-line @next/next/no-img-element */ <ZoomBox className="fc-zoom" onTap={() => setFlip((f) => !f)}><img src={`/media/${it.c.image_back}`} alt="" loading="lazy" draggable={false} /></ZoomBox>}<span className="fc-text">{it.c.back}</span><span className="fc-hint">Tap to flip back</span></span>
      </div>
    )}
    </Swipe>
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => go(-1)} aria-label="Previous card" className="h-11 w-11 shrink-0 rounded-full border-2 border-line flex items-center justify-center"><Arrow dir="l" /></button>
      <div className="min-w-0 flex-1 text-center text-xs font-black uppercase tracking-widest text-muted">Card {i + 1} of {items.length}</div>
      <button type="button" onClick={() => { setSeed((s) => s + 1); setI(0); setFlip(false); }} className="fc-btn skip !px-4">Shuffle</button>
      <button type="button" onClick={() => go(1)} aria-label="Next card" className="h-11 w-11 shrink-0 rounded-full border-2 border-line flex items-center justify-center"><Arrow dir="r" /></button>
    </div>
  </div>);
}
