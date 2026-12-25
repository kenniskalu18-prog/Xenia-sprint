"use client";
import { useState } from "react";
import Link from "next/link";
import { Padlock } from "@/components/Padlock";
import { BackButton } from "@/components/BackButton";
import { themeFor, subjectOfCode } from "@/lib/theme";
import { moduleCover } from "@/lib/moduleArt";

export type FreeData = { topics: { name: string; slides: number; videos: number; slide: string | null; video: string | null }[]; decks: { name: string; lesson: string | null }[]; books: number };
const TABS = [["slides", "Slides"], ["textbook", "Textbooks"], ["video", "Videos"], ["cards", "Cards"]] as const;
type Tab = (typeof TABS)[number][0];
type Row = { label: string; href?: string };

/** The library without a plan: the same tabs and tiles, with the first of each kind open. No file, video, channel, book or card is named. */
export function FreeLibrary({ code, title, data, books, note, booksLocked }: { booksLocked?: boolean; code: string; title: string; data: FreeData | null; books: number; note: string | null }) {
  const [tab, setTab] = useState<Tab>("slides");
  const [open, setOpen] = useState<number | null>(null);
  const back = encodeURIComponent(`/library/${code}`);
  const view = (k: string, id: string) => `/view?k=${k}&id=${encodeURIComponent(id)}&b=${back}`;
  const nBooks = booksLocked ? 0 : Math.max(books, data?.books ?? 0);
  const times = (n: number, label: string): Row[] => Array.from({ length: Math.max(0, n) }, () => ({ label }));

  const tiles: { name: string; count: number; rows: Row[] }[] = !data ? [] : tab === "textbook"
    ? times(nBooks, "Textbook").map((r) => ({ name: r.label, count: 1, rows: [r] }))
    : tab === "cards" ? data.decks.map((d, i) => ({ name: d.name, count: 1, rows: [i === 0 && d.lesson ? { label: "Flashcards", href: `/lesson/${d.lesson}` } : { label: "Flashcards" }] }))
    : data.topics.filter((t) => (tab === "video" ? t.videos : t.slides) > 0).map((t, i) => {
      const rows: Row[] = tab === "video"
        ? [...(t.video ? [{ label: "Video", href: view("video", t.video) }] : []), ...times(t.videos - (t.video ? 1 : 0), "Video")]
        : [...(i === 0 && note ? [{ label: "Handwritten notes", href: view("slides", note) }] : []), ...times(t.slides, "Slides"), ...times(Math.min(nBooks, 2), "Textbook pages")];
      return { name: t.name, count: rows.length, rows };
    });
  // Only one of each kind opens in a module, however many tiles hold a candidate.
  const seen = new Set<string>();
  for (const t of tiles) t.rows = t.rows.map((r) => { if (!r.href) return r; if (seen.has(r.label)) return { label: r.label }; seen.add(r.label); return r; });
  const free = (t: { rows: Row[] }) => t.rows.some((r) => r.href);
  const cur = open === null ? null : tiles[open];

  return (<div className="themed space-y-4" style={themeFor(subjectOfCode(code))}>
    <div className="flex items-center gap-3"><BackButton fallback="/library" /><h1 className="min-w-0 text-2xl font-black leading-tight">{code} · {title}</h1></div>
    <Link data-noplay href="/plans" className="flex items-center justify-between gap-3 rounded-2xl border-2 border-gold bg-gold-soft px-3 py-2"><span className="text-sm font-black">A plan opens the whole library</span><span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">SEE PLANS</span></Link>
    <div className="lib-tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setOpen(null); }}>{l}</button>)}</div>
    {cur ? <div className="space-y-3">
      <button type="button" onClick={() => setOpen(null)} className="min-h-11 font-black text-info">Back to all</button>
      <h2 className="lib-head">{cur.name}</h2>
      {cur.rows.map((r, i) => r.href
        ? <Link key={i} href={r.href} className="lib-card"><span className="min-w-0 flex-1 font-black">{r.label}</span><span className="rounded-xl bg-gold px-3 py-1 text-xs font-black text-black">OPEN</span></Link>
        : <Link key={i} href="/plans" className="lib-card text-muted" aria-label={`${r.label}, locked`}><Padlock /><span className="min-w-0 flex-1 font-black">{r.label}</span></Link>)}
    </div> : <ul className="lib-grid">{tiles.map((t, i) => {
      const inner = (<><span className="lib-item-cov lib-tile-cov" style={{ position: "relative", display: "block" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={moduleCover(code, subjectOfCode(code))} alt="" style={free(t) ? undefined : { filter: "grayscale(1) brightness(.6)" }} />
        {!free(t) && <span className="absolute inset-0 grid place-items-center text-white"><Padlock s={34} /></span>}</span>
        <span className="lib-tile-tx"><span className="block font-black lib-tile-name">{t.name}</span></span></>);
      return <li key={i}>{free(t) ? <button type="button" onClick={() => setOpen(i)} className="lib-tile w-full text-left">{inner}</button> : <Link href="/plans" className="lib-tile" aria-label={`${t.name}, locked`}>{inner}</Link>}</li>;
    })}</ul>}
    {!cur && !tiles.length && <p className="card text-center font-bold text-muted">{booksLocked && tab === "textbook" ? "Textbooks are locked for now." : "Nothing here yet."}</p>}
  </div>);
}
