"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

export type SItem = { kind: "slides" | "textbook" | "video"; title: string; id: string; code: string; topic: string };
const KL = { slides: "Slides", textbook: "Book", video: "Video" } as const;

export function LibrarySearch({ items }: { items: SItem[] }) {
  const [q, setQ] = useState("");
  const res = useMemo(() => {
    const w = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (!w.length) return [];
    const sc = (i: SItem) => { const t = i.title.toLowerCase(), tp = `${i.topic} ${i.code}`.toLowerCase(); let s = 0; for (const x of w) { const a = t.split(/[^a-z0-9]+/).some((y) => y.startsWith(x)) ? (t.startsWith(x) ? 100 : 80) : t.includes(x) ? 50 : tp.includes(x) ? 20 : 0; if (!a) return 0; s += a; } return s; };
    return items.map((i) => ({ i, s: sc(i) })).filter((x) => x.s).sort((a, b) => b.s - a.s).slice(0, 40).map((x) => x.i);
  }, [q, items]);
  return (<div className="space-y-2">
    <div className="relative">
      <input className="input lib-slim !pr-12 w-full" type="text" inputMode="search" autoComplete="off" placeholder="Search all slides, textbooks and videos" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the library" />
      {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/10 flex items-center justify-center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5 5 19" /></svg></button>}
    </div>
    {q.trim() && <ul className="space-y-1.5">{res.length === 0 && <li className="text-center text-muted font-bold py-4">Nothing matches. Try another word.</li>}
      {res.map((i) => <li key={`${i.kind}-${i.id}`}><Link href={`/view?k=${i.kind}&id=${encodeURIComponent(i.id)}&b=${encodeURIComponent("/library")}`} className="lib-card items-center"><span className="min-w-0 flex-1"><span className="block font-black text-sm leading-snug">{i.title}</span><span className="block text-xs font-semibold text-muted">{i.code} · {i.topic}</span></span><span className="text-xs font-black text-info shrink-0">{KL[i.kind]}</span></Link></li>)}</ul>}
  </div>);
}
