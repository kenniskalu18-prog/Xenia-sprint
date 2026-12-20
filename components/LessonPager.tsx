"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

type L = { id: string; title: string; status: string; position: number };
const PER = 5;
const Chev = ({ d }: { d: "l" | "r" }) => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d === "l" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg>);

/** Lessons of one module, five at a time with next and previous, and a box to find one by name or number. */
export function LessonPager({ lessons, initialQuery = "" }: { lessons: L[]; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [page, setPage] = useState(0);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase(); if (!s) return lessons;
    return lessons.filter((l) => l.title.toLowerCase().includes(s) || String(l.position) === s);
  }, [lessons, q]);
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const p = Math.min(page, pages - 1);
  const rows = list.slice(p * PER, p * PER + PER);
  return (<div className="space-y-2">
    {<input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Find a lesson by name or number" aria-label="Find a lesson" className="w-full rounded-xl border-2 border-line bg-paper px-3 py-2 text-sm font-bold text-ink placeholder:text-muted" />}
    <ul className="adm-list">{rows.map((l) => (
      <li key={l.id}><span className="adm-no">{l.position}</span><span className="adm-name">{l.title}</span>
        <span className={`adm-dot s-${l.status}`} title={l.status.replace("_", " ")} aria-label={l.status.replace("_", " ")} /><Link className="adm-btn" href={`/admin/lesson/${l.id}`}>Edit</Link></li>))}
      {rows.length === 0 && <li className="adm-empty">{lessons.length === 0 ? "No lessons yet." : "No lesson matches that."}</li>}</ul>
    {list.length > PER && <div className="flex items-center gap-2">
      <button type="button" disabled={p === 0} onClick={() => setPage(p - 1)} aria-label="Previous 5 lessons" className="adm-btn inline-flex items-center gap-1 disabled:opacity-40"><Chev d="l" />Previous 5</button>
      <span className="flex-1 text-center text-xs font-black text-muted">{p * PER + 1}–{Math.min(list.length, p * PER + PER)} of {list.length}</span>
      <button type="button" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} aria-label="Next 5 lessons" className="adm-btn inline-flex items-center gap-1 disabled:opacity-40">Next 5<Chev d="r" /></button>
    </div>}
  </div>);
}
