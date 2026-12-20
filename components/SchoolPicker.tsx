"use client";
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { SCHOOLS, monogram, monogramColor } from "@/lib/schools";
import { Icon } from "@/components/Icons";

/** Round badge with the school's letters. It is a generated monogram, not an official crest. */
export function SchoolBadge({ label, size = 36 }: { label: string; size?: number }) {
  const t = monogram(label);
  return <span aria-hidden className="grid shrink-0 place-items-center rounded-full font-black" style={{ width: size, height: size, background: monogramColor(label), color: "#ffffff", fontSize: size * (t.length > 3 ? 0.27 : 0.33) }}>{t}</span>;
}

/** School chooser: a button that opens a searchable bottom sheet, plus an "Other" box and a leaderboard switch. Controlled by the parent. */
export function SchoolPicker({ school, other, show, onSchool, onOther, onShow }: { school: string; other: string; show?: boolean; onSchool: (v: string) => void; onOther: (v: string) => void; onShow?: (v: boolean) => void }) {
  const [open, setOpen] = useState(false); const [q, setQ] = useState(""); const [adding, setAdding] = useState(false); const [custom, setCustom] = useState("");
  const list = useMemo(() => { const t = q.trim().toLowerCase(); return t ? SCHOOLS.filter((s) => s.toLowerCase().includes(t)) : SCHOOLS; }, [q]);
  const pick = (s: string) => { onSchool(s); setOpen(false); setQ(""); setAdding(false); };
  // Names that look like the one being typed: shared words, or a name that contains the other. The learner says whether one is theirs.
  const [rejected, setRejected] = useState(false);
  const like = useMemo(() => {
    const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !["the", "and", "of", "school", "college", "university", "federal", "state", "polytechnic"].includes(w));
    const t = custom.trim().toLowerCase(); if (t.length < 3) return [] as string[];
    const tw = norm(custom);
    return SCHOOLS.filter((x) => x !== "Other").map((x) => { const xw = norm(x); const hit = tw.filter((w) => xw.some((v) => v === w || (w.length > 4 && (v.startsWith(w.slice(0, 5)) || w.startsWith(v.slice(0, 5)))))).length; const sub = x.toLowerCase().includes(t) || t.includes(x.toLowerCase()); return { x, score: sub ? 99 : hit }; })
      .filter((r) => r.score >= Math.min(2, Math.max(1, tw.length))).sort((a, b) => b.score - a.score).slice(0, 4).map((r) => r.x);
  }, [custom]);
  const addOwn = () => { const t = custom.trim(); if (t.length < 3) return; onSchool("Other"); onOther(t); setOpen(false); setQ(""); setAdding(false); setCustom(""); setRejected(false); };
  return (<div className="space-y-3">
    <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Choose a school" className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-line bg-paper px-3 min-h-14 text-left">
      {school ? <SchoolBadge label={school === "Other" ? other || "Other" : school} /> : <span className="grid size-9 place-items-center rounded-full bg-snow text-muted"><Icon name="atlas" size={20} /></span>}
      <span className={`min-w-0 flex-1 truncate font-black ${school ? "text-ink" : "text-muted"}`}>{school === "Other" ? other || "Other" : school || "Choose your school"}</span>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-muted" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
    </button>
    {school === "Other" && <input value={other} onChange={(e) => onOther(e.target.value)} maxLength={80} className="input w-full" placeholder="Type your school" aria-label="Your school name" />}
    {onShow && <label className="flex items-center gap-3 font-bold text-sm"><input type="checkbox" checked={!!show} onChange={(e) => onShow(e.target.checked)} className="size-5 accent-[var(--color-info)]" />Show my school under my name on leaderboards</label>}
    {open && typeof document !== "undefined" && createPortal(
      <div className="confirm-back" onClick={() => setOpen(false)} role="presentation">
        <div className="confirm-sheet !p-0" style={{ display: "flex", flexDirection: "column", height: "min(82dvh, 680px)", maxHeight: "82dvh" }} role="dialog" aria-label="Choose your school" onClick={(e) => e.stopPropagation()}>
          <div className="shrink-0 px-4 pt-4 pb-2 space-y-3">
            <div className="mx-auto h-1.5 w-10 rounded-full bg-line" />
            <div className="searchbar flex items-center gap-2 rounded-2xl border-2 border-line bg-snow px-3 min-h-12">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" className="text-muted" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search schools" aria-label="Search schools" className="min-w-0 flex-1 bg-transparent font-bold text-ink outline-none" />
              {q && <button type="button" aria-label="Clear search" onClick={() => setQ("")} className="text-muted"><Icon name="close" size={18} /></button>}
            </div>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-4 overscroll-contain" style={{ WebkitOverflowScrolling: "touch", touchAction: "pan-y" }}>
            {list.filter((s) => s !== "Other").map((s) => (<li key={s}><button type="button" onClick={() => pick(s)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left active:bg-snow" style={school === s ? { background: "color-mix(in srgb, var(--color-info) 14%, var(--color-paper))" } : undefined}>
              {s === "Other" ? <span className="grid size-9 place-items-center rounded-full bg-snow text-muted"><Icon name="plus" size={18} /></span> : <SchoolBadge label={s} />}
              <span className="min-w-0 flex-1 font-bold text-ink">{s === "Other" ? "My school is not listed" : s}</span>
              {school === s && <span className="text-info"><Icon name="check" size={20} /></span>}
            </button></li>))}
            {list.length === 0 && <li className="px-4 py-8 text-center font-bold text-muted">No school matches that search.</li>}
          </ul>
          <div className="shrink-0 border-t border-line px-4 pt-3" style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))" }}>
            {adding ? (<div className="space-y-2"><input autoFocus value={custom} onChange={(e) => { setCustom(e.target.value); setRejected(false); }} maxLength={80} placeholder="Type the full name of your school" aria-label="Your school name" className="input w-full" />
              {like.length > 0 && !rejected && (<div className="rounded-2xl border-2 border-line p-3 space-y-2"><p className="text-sm font-black">Is your school one of these?</p>
                {like.map((x) => <button key={x} type="button" onClick={() => pick(x)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left active:bg-snow"><SchoolBadge label={x} /><span className="min-w-0 flex-1 font-bold">{x}</span><span className="text-xs font-black text-info">Yes, mine</span></button>)}
                <button type="button" onClick={() => setRejected(true)} className="w-full min-h-10 text-sm font-black text-muted">No, none of these. Add mine</button></div>)}
              <div className="flex gap-2"><button type="button" onClick={() => setAdding(false)} className="btn flex-1">Back</button><button type="button" disabled={custom.trim().length < 3 || (like.length > 0 && !rejected)} onClick={addOwn} className="btn btn-info flex-1">Add my school</button></div></div>)
              : (<button type="button" onClick={() => { setAdding(true); setCustom(q.trim()); }} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line min-h-12 font-black text-info"><Icon name="plus" size={18} />Can&apos;t find your school? Add it</button>)}
          </div>
        </div>
      </div>, document.body)}
  </div>);
}
export const schoolValue = (school: string, other: string) => (school === "Other" ? other.trim() : school);
