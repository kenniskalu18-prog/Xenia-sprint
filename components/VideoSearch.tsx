"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

export type VItem = { id: string; title: string; channel: string | null; tag: string; text: string };

/** Search bar for the video page. It slides away while scrolling down and returns the moment scrolling stops or goes up, like the library bar. Suggestions appear as you type. */
export function VideoSearch({ items, back }: { items: VItem[]; back: string }) {
  const [q, setQ] = useState("");
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0); const timer = useRef<ReturnType<typeof setTimeout> | null>(null); const focused = useRef(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY; const d = y - last.current; last.current = y;
      if (timer.current) clearTimeout(timer.current);
      if (y < 60 || d < -2 || focused.current) setHide(false);
      else if (d > 2) { setHide(true); timer.current = setTimeout(() => setHide(false), 180); }
    };
    const onDoc = (e: Event) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("scroll", onScroll, { passive: true }); document.addEventListener("pointerdown", onDoc);
    return () => { window.removeEventListener("scroll", onScroll); document.removeEventListener("pointerdown", onDoc); if (timer.current) clearTimeout(timer.current); };
  }, []);
  const res = useMemo(() => {
    const w = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean); if (!w.length) return [];
    const words = (t: string) => t.split(/[^a-z0-9]+/);
    const out: { i: VItem; s: number }[] = [];
    for (const i of items) {
      const t = i.title.toLowerCase(), x = i.text.toLowerCase(); let s = 0, ok = true;
      for (const k of w) { const a = t.startsWith(k) ? 100 : words(t).some((y) => y.startsWith(k)) ? 80 : t.includes(k) ? 50 : words(x).some((y) => y.startsWith(k)) ? 25 : x.includes(k) ? 10 : 0; if (!a) { ok = false; break; } s += a; }
      if (ok) out.push({ i, s });
    }
    return out.sort((a, b) => b.s - a.s).slice(0, 12).map((o) => o.i);
  }, [q, items]);
  return (<div ref={ref} className={`lib-sticky vs-bar ${hide ? "away" : ""}`} style={{ marginInline: "-1rem", paddingInline: "1rem" }}>
    <div className="relative">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
      <input className="input vs-in !pl-10 !pr-12 w-full" type="text" inputMode="search" enterKeyHint="search" autoComplete="off" placeholder="Search videos" aria-label="Search videos" value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => { focused.current = true; setOpen(true); }} onBlur={() => { focused.current = false; }} />
      {q && <button type="button" aria-label="Clear search" onClick={() => { setQ(""); setOpen(false); }} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-line flex items-center justify-center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5 5 19" /></svg></button>}
    </div>
    {open && q.trim() && <ul className="absolute left-4 right-4 top-full -mt-1 z-30 max-h-[70dvh] overflow-y-auto rounded-2xl border-2 border-line bg-paper shadow-lg divide-y divide-line">
      {res.length === 0 && <li className="px-4 py-4 text-center text-sm font-bold text-muted">No video matches. Try another word.</li>}
      {res.map((i) => <li key={i.id}><Link replace href={`/view?k=video&id=${i.id}&b=${encodeURIComponent(back)}&a=1`} onClick={() => setOpen(false)} className="flex items-center gap-3 p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${i.id}/default.jpg`} alt="" loading="lazy" className="w-24 aspect-video object-cover rounded-lg bg-line shrink-0" />
        <span className="min-w-0"><span className="block text-sm font-bold leading-snug line-clamp-2">{i.title}</span><span className="block text-xs text-muted mt-0.5 line-clamp-1">{[i.channel, i.tag].filter(Boolean).join(" · ")}</span></span></Link></li>)}
    </ul>}
  </div>);
}
