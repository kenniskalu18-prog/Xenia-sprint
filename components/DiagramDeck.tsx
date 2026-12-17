"use client";
import { useState } from "react";

export type DiagramCard = { id: string; title: string; labeled: string; unlabeled: string };
export type DiagramGroup = { lesson: string; cards: DiagramCard[] };

function Card({ c, all }: { c: DiagramCard; all: boolean }) {
  const [flip, setFlip] = useState(false);
  const shown = all || flip;
  return (
    <button type="button" onClick={() => setFlip(!flip)} aria-label={`${c.title}: ${shown ? "labeled" : "not labeled"}. Tap to flip`}
      className="block w-full overflow-hidden rounded-2xl border-2 border-line bg-white text-left">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/media/${shown ? c.labeled : c.unlabeled}`} alt={c.title} loading="lazy" className="block w-full bg-white" style={{ aspectRatio: "4 / 3", objectFit: "contain" }} />
      <span className="flex items-center justify-between gap-2 border-t-2 border-line px-3 py-2 text-xs font-black">
        <span className="truncate">{c.title}</span>
        <span className={shown ? "text-primary" : "text-muted"}>{shown ? "Labeled" : "Not labeled"}</span>
      </span>
    </button>
  );
}

export function DiagramDeck({ groups }: { groups: DiagramGroup[] }) {
  const [all, setAll] = useState(false);
  const total = groups.reduce((n, g) => n + g.cards.length, 0);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-muted">{total} diagrams. Tap a card to flip it.</p>
        <button type="button" onClick={() => setAll(!all)} className="rounded-xl border-2 border-line px-3 py-2 text-xs font-black">{all ? "Hide labels" : "Show all labels"}</button>
      </div>
      {groups.map((g) => (
        <section key={g.lesson} className="space-y-3">
          <h2 className="text-lg font-black">{g.lesson}</h2>
          <div className="grid gap-3 sm:grid-cols-2">{g.cards.map((c) => <Card key={c.id} c={c} all={all} />)}</div>
        </section>
      ))}
    </div>
  );
}
