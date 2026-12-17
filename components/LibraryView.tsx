"use client";
import { useMemo, useState } from "react";

export type LibItem = { key: string; kind: "slides" | "textbook" | "video"; title: string; id: string; module: string; topic: string; sort: number; where: string; note?: string; channel?: string };
const TABS = [["slides", "Slides"], ["textbook", "Textbooks"], ["video", "Videos"]] as const;

function Thumb({ it }: { it: LibItem }) {
  const [bad, setBad] = useState(false);
  const src = it.kind === "video" ? `https://i.ytimg.com/vi/${it.id}/mqdefault.jpg` : `https://drive.google.com/thumbnail?id=${it.id}&sz=w400`;
  return (<span className={`lib-thumb ${it.kind}`}>
    {!bad && /* eslint-disable-next-line @next/next/no-img-element */ <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />}
    <span className="lib-badge">{it.kind === "video" ? "VIDEO" : it.kind === "textbook" ? "BOOK" : "SLIDES"}</span>
  </span>);
}
const href = (it: LibItem) => it.kind === "video" ? `https://www.youtube.com/watch?v=${it.id}` : `https://drive.google.com/file/d/${it.id}/view`;

export function LibraryView({ items }: { items: LibItem[] }) {
  const [tab, setTab] = useState<"slides" | "textbook" | "video">("slides");
  const [q, setQ] = useState("");
  const [mod, setMod] = useState("all");
  const counts = useMemo(() => ({ slides: items.filter((i) => i.kind === "slides").length, textbook: items.filter((i) => i.kind === "textbook").length, video: items.filter((i) => i.kind === "video").length }), [items]);
  const mods = useMemo(() => [...new Set(items.filter((i) => i.kind === tab).map((i) => i.module))].sort(), [items, tab]);
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => i.kind === tab && (mod === "all" || i.module === mod) && words.every((w) => `${i.title} ${i.topic} ${i.where} ${i.module} ${i.note ?? ""} ${i.channel ?? ""}`.toLowerCase().includes(w)))
      .sort((a, b) => a.module.localeCompare(b.module) || a.sort - b.sort || a.title.localeCompare(b.title));
  }, [items, tab, q, mod]);
  const groups = useMemo(() => { const g: { head: string; list: LibItem[] }[] = []; for (const i of shown) { const h = `${i.module} · ${i.topic}`; const last = g[g.length - 1]; if (last && last.head === h) last.list.push(i); else g.push({ head: h, list: [i] }); } return g; }, [shown]);
  return (<div className="space-y-4">
    <div className="lib-tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); setMod("all"); }}>{l}<span>{counts[k]}</span></button>)}</div>
    <input className="input" type="search" placeholder={tab === "video" ? "Search videos by title, topic or channel" : tab === "textbook" ? "Search textbooks" : "Search slides by name, topic or keyword"} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the library" />
    {mods.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1">{["all", ...mods].map((m) => <button key={m} className={`lib-chip ${mod === m ? "on" : ""}`} onClick={() => setMod(m)}>{m === "all" ? "All modules" : m}</button>)}</div>}
    {groups.length === 0 && <p className="text-center text-muted font-bold py-8">Nothing matches. Try another word.</p>}
    {groups.map((g) => (<section key={g.head} className="space-y-2">
      <h2 className="lib-head">{g.head}</h2>
      <div className="grid gap-2 sm:grid-cols-2">{g.list.map((i) => (
        <a key={i.key} href={href(i)} target="_blank" rel="noopener noreferrer" className="lib-card">
          <Thumb it={i} />
          <span className="min-w-0 flex-1"><span className="block font-black leading-snug text-sm">{i.title}</span>
            <span className="block text-xs font-semibold text-muted leading-snug mt-0.5">{i.kind === "video" && i.channel ? `${i.channel} · ` : ""}{i.where}</span>
            {i.note && <span className="block text-xs font-semibold text-muted">{i.note}</span>}
            <span className="block text-xs font-black text-info mt-1">Open →</span></span>
        </a>))}</div></section>))}
  </div>);
}
