"use client";
import { useEffect, useState } from "react";
import { ZoomBox } from "@/components/ZoomBox";

export type DiagramCard = { id: string; title: string; labeled: string; unlabeled: string };
export type DiagramGroup = { lesson: string; sort: number; cards: DiagramCard[]; lessonId?: string; img?: number; text?: number; thumb?: string };

const Arrow = ({ dir }: { dir: "l" | "r" }) => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={dir === "l" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg>);
const Eye = ({ on }: { on: boolean }) => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{!on && <path d="M4 4l16 16" />}</svg>);

/** One diagram at a time: tap the picture to flip between the not-labeled and labeled version. */
export function Flash({ cards, tone }: { cards: DiagramCard[]; tone: string }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const c = cards[i];
  const go = (d: number) => { setI((i + d + cards.length) % cards.length); setShown(false); };
  useEffect(() => { for (const k of [i + 1, i - 1]) { const n = cards[(k + cards.length) % cards.length]; if (n) for (const s of [n.unlabeled, n.labeled]) { const im = new Image(); im.src = `/media/${s}`; } } }, [i, cards]);
  return (
    <div className="rounded-2xl border-2 border-line bg-paper p-2" style={{ borderTop: `6px solid ${tone}` }}>
      <ZoomBox onTap={() => setShown((v) => !v)} className="dfig rounded-xl bg-paper">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={`${c.id}-${shown}`} src={`/media/${shown ? c.labeled : c.unlabeled}`} alt={`${c.title}, ${shown ? "labeled" : "lettered, labels hidden"}`} draggable={false} className="block w-full bg-paper" style={{ height: "min(62vh, 440px)", objectFit: "contain", animation: "xsflip .25s ease" }} />
      </ZoomBox>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={() => go(-1)} aria-label="Previous diagram" className="h-11 w-11 shrink-0 rounded-full border-2 border-line flex items-center justify-center"><Arrow dir="l" /></button>
        <div className="min-w-0 flex-1 text-center">
          <div className="truncate text-sm font-black">{c.title}</div>
          <div className="text-xs font-bold text-muted">{i + 1} of {cards.length} · {shown ? "Labeled" : "Lettered"} · pinch or double-tap to zoom</div>
        </div>
        <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide labels" : "Show labels"} className="h-11 w-11 shrink-0 rounded-full text-white flex items-center justify-center" style={{ background: tone }}><Eye on={shown} /></button>
        <button type="button" onClick={() => go(1)} aria-label="Next diagram" className="h-11 w-11 shrink-0 rounded-full border-2 border-line flex items-center justify-center"><Arrow dir="r" /></button>
      </div>
    </div>
  );
}

export function DiagramDeck({ groups, tones, q }: { groups: DiagramGroup[]; tones: string[]; q: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const list = words.length
    ? [{ lesson: "Results", sort: 0, cards: groups.flatMap((g) => g.cards).filter((c) => words.every((w) => c.title.toLowerCase().includes(w))) }].filter((g) => g.cards.length)
    : groups;
  if (!list.length) return <p className="text-center text-muted font-bold py-8">Nothing matches. Try another word.</p>;
  return (<>{list.map((g, gi) => {
    const tone = tones[gi % tones.length]; const isOpen = words.length > 0 || open === g.lesson;
    return (<section key={g.lesson} className="space-y-2">
      {!words.length && <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : g.lesson)} className="w-full flex items-center gap-3 rounded-2xl border-2 border-line bg-paper p-3 text-left" style={{ borderLeft: `8px solid ${tone}` }}>
        <span className="shrink-0 overflow-hidden rounded-xl bg-snow" style={{ width: 56, height: 56 }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/media/${g.cards[0].labeled}`} alt="" width={56} height={56} loading="lazy" style={{ width: 56, height: 56, objectFit: "cover" }} /></span>
        <span className="flex-1 min-w-0"><span className="block font-black leading-tight">{g.lesson}</span><span className="block text-xs font-semibold text-muted">{g.cards.length} diagram card{g.cards.length === 1 ? "" : "s"}</span></span>
        <span aria-hidden className="set-chev" style={{ rotate: isOpen ? "135deg" : "45deg", transition: "rotate .2s" }} />
      </button>}
      {isOpen && <Flash key={g.lesson + words.join()} cards={g.cards} tone={tone} />}
    </section>);
  })}</>);
}
