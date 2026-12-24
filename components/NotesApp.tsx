"use client";
import { FreeLimit, useFree } from "@/components/FreeLimit";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Icon } from "@/components/Icons";
import { NOTE_COLORS } from "@/lib/notes";
import { NotesBook, type Book } from "@/components/NotesBook";

const PAPER_BG: Record<string, string> = {
  lined: "repeating-linear-gradient(to bottom, transparent 0 31px, color-mix(in srgb, var(--color-info) 35%, transparent) 31px 32px)",
  grid: "linear-gradient(color-mix(in srgb, var(--color-info) 25%, transparent) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(90deg, color-mix(in srgb, var(--color-info) 25%, transparent) 1px, transparent 1px) 0 0 / 28px 28px",
  plain: "none",
};
const COLORS = Object.keys(NOTE_COLORS);
const btn = "rounded-2xl px-4 min-h-11 font-black text-white inline-flex items-center justify-center gap-2 active:translate-y-[2px] transition-transform";

export function NotesApp({ modules, openNote }: { modules: string[]; openNote?: string }) {
  const free = useFree(); const [limit, setLimit] = useState("");
  const sb = supabaseBrowser();
  const [books, setBooks] = useState<Book[] | null>(null); const [book, setBook] = useState<Book | null>(null); const [openId, setOpenId] = useState<string | undefined>(openNote);
  const [filter, setFilter] = useState(""); const [making, setMaking] = useState(false);
  const loadBooks = useCallback(async () => { const { data } = await sb.from("note_books").select("id,title,module_code,paper,color").order("created_at", { ascending: false }); setBooks((data ?? []) as Book[]); return (data ?? []) as Book[]; }, [sb]);
  useEffect(() => { loadBooks().then(async (bs) => { if (openNote) { const { data } = await sb.from("notes").select("book_id").eq("id", openNote).maybeSingle(); const b = data && bs.find((x) => x.id === data.book_id); if (b) setBook(b); } }); }, [loadBooks, openNote, sb]);
  if (book) return <NotesBook key={book.id} book={book} books={books ?? []} openNote={openId} onBack={() => { setBook(null); setOpenId(undefined); loadBooks(); }} onDeleted={() => { setBook(null); loadBooks(); }} />;
  const shown = (books ?? []).filter((b) => !filter || b.module_code === filter);
  return (<div className="max-w-xl mx-auto space-y-4">
    <div className="flex items-center gap-3"><Link href="/planner" aria-label="Back to planner" className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></Link><h1 className="text-2xl flex-1">Notes</h1>
      <button type="button" onClick={() => (free && (books?.length ?? 0) >= 1 ? setLimit("Without a plan you can keep one notebook.") : setMaking(true))} aria-label="New notebook" className="grid size-11 place-items-center rounded-2xl text-white" style={{ background: "var(--color-info)", boxShadow: "0 3px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}><Icon name="plus" size={22} /></button></div>
    {modules.length > 0 && <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-1">{["", ...modules].map((m) => <button key={m || "all"} type="button" onClick={() => setFilter(m)} className="shrink-0 rounded-full border-2 px-3 py-1 text-sm font-black" style={{ borderColor: filter === m ? "var(--color-info)" : "var(--color-line)", color: filter === m ? "var(--color-info)" : "var(--color-muted)" }}>{m || "All"}</button>)}</div>}
    {books === null ? <p className="text-center font-bold text-muted py-8">Loading...</p> : !shown.length ? <div className="text-center space-y-3 py-10"><p className="font-semibold text-muted">No notebooks yet. Make one for each module, like ANA 201 or ANA 203.</p><button type="button" onClick={() => setMaking(true)} className={btn + " mx-auto"} style={{ background: "var(--color-info)" }}>New notebook</button></div>
      : <ul className="grid grid-cols-2 gap-4">{shown.map((b) => { const c = NOTE_COLORS[b.color] ?? NOTE_COLORS.blue; return (<li key={b.id}><button type="button" onClick={() => setBook(b)} className="nb-cover w-full text-left" style={{ ["--nb" as string]: c.edge, ["--nb2" as string]: c.bg }}>
        <span className="nb-spine" aria-hidden />
        <span className="nb-body"><span className="nb-badge">{b.module_code ?? "General"}</span><span className="nb-title">{b.title}</span>
          <span className="nb-label"><Icon name="notes" size={14} />{b.paper} paper</span></span></button></li>); })}</ul>}
    {limit && <FreeLimit text={limit} onClose={() => setLimit("")} />}
    {making && <NewBook modules={modules} onClose={() => setMaking(false)} onMade={async () => { setMaking(false); await loadBooks(); }} />}
  </div>);
}

function NewBook({ modules, onClose, onMade }: { modules: string[]; onClose: () => void; onMade: () => void }) {
  const sb = supabaseBrowser(); const [title, setTitle] = useState(""); const [mod, setMod] = useState(""); const [paper, setPaper] = useState<Book["paper"]>("lined"); const [color, setColor] = useState("blue"); const [busy, setBusy] = useState(false);
  const make = async () => { setBusy(true); const { data: u } = await sb.auth.getUser(); await sb.from("note_books").insert({ user_id: u.user!.id, title: title.trim(), module_code: mod || null, paper, color }); setBusy(false); onMade(); };
  return (<div className="confirm-back" role="dialog" aria-modal="true" aria-label="New notebook" onClick={onClose}><div className="confirm-sheet" style={{ justifyItems: "stretch", textAlign: "left" }} onClick={(e) => e.stopPropagation()}>
    <h2 className="text-xl text-center">New notebook</h2>
    <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} className="input w-full" placeholder="Name, for example ANA 201 lecture notes" aria-label="Notebook name" />
    <select value={mod} onChange={(e) => setMod(e.target.value)} className="input w-full" aria-label="Module"><option value="">No module</option>{modules.map((m) => <option key={m} value={m}>{m}</option>)}</select>
    <div className="grid grid-cols-3 gap-2">{(["lined", "plain", "grid"] as const).map((p) => <button key={p} type="button" onClick={() => setPaper(p)} className="rounded-xl border-2 h-16 text-xs font-black uppercase" style={{ borderColor: paper === p ? "var(--color-info)" : "var(--color-line)", background: "var(--color-paper)", backgroundImage: PAPER_BG[p], color: "var(--color-ink)" }}>{p}</button>)}</div>
    <div className="flex justify-center gap-2">{COLORS.map((c) => <button key={c} type="button" aria-label={c} onClick={() => setColor(c)} className="size-9 rounded-full border-4" style={{ background: NOTE_COLORS[c].edge, borderColor: color === c ? "var(--color-ink)" : "transparent" }} />)}</div>
    <button type="button" disabled={busy || !title.trim()} onClick={make} className={btn + " w-full !min-h-14 disabled:opacity-50"} style={{ background: "var(--color-ok)" }}>Create</button>
    <button type="button" onClick={onClose} className="w-full min-h-11 font-black text-muted">Cancel</button></div></div>);
}
