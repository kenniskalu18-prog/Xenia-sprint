"use client";
import { FreeLimit, useFree } from "@/components/FreeLimit";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Icon } from "@/components/Icons";
import { MakingBar, tick } from "@/components/MakingBar";
import { SendToFriends } from "@/components/SendToFriends";
import { NOTE_COLORS, cleanHtml, stickyHtml, stickyList, splitStickies, joinStickies, type Sticky } from "@/lib/notes";
import { buildFromText, htmlToText } from "@/lib/textQuiz";
import { formatSpoken } from "@/lib/voiceFormat";

export type Book = { id: string; title: string; module_code: string | null; paper: "lined" | "plain" | "grid"; color: string };
export type Note = { id: string; book_id: string; title: string; html: string; sticky: boolean; color: string; created_at?: string; updated_at: string };
const COLS = "id,book_id,title,html,sticky,color,created_at,updated_at";
const COLORS = Object.keys(NOTE_COLORS);
const LINES: Record<string, string> = {
  lined: "repeating-linear-gradient(to bottom, transparent 0 29px, color-mix(in srgb, var(--color-info) 22%, transparent) 29px 30px)",
  grid: "linear-gradient(color-mix(in srgb, var(--color-info) 18%, transparent) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(90deg, color-mix(in srgb, var(--color-info) 18%, transparent) 1px, transparent 1px) 0 0 / 28px 28px",
  plain: "none",
};
const pill = "inline-flex items-center justify-center gap-2 rounded-xl px-3 min-h-10 font-black text-sm border-2 border-line";

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  if (typeof document === "undefined") return null;
  return createPortal(<div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
    <div role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-paper border-2 border-line p-4 space-y-3 max-h-[85dvh] overflow-y-auto" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
      <div className="flex items-center gap-2"><p className="flex-1 text-lg font-black truncate">{title}</p><button type="button" aria-label="Close" onClick={onClose} className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="close" size={18} /></button></div>
      {children}</div></div>, document.body);
}
type Ed = { save: () => void; html: () => string; add: (s: Partial<Sticky> & { c: string; t: string }) => number; take: (i: number) => Sticky | undefined; update: (i: number, p: Partial<Sticky>) => void };
const Row = ({ label, onClick, tone }: { label: string; onClick: () => void; tone?: string }) => <button type="button" onClick={onClick} className="w-full text-left rounded-2xl border-2 border-line px-4 min-h-12 font-black" style={{ color: tone }}>{label}</button>;

type Target = { kind: "page"; note: Note } | { kind: "sticky"; note: Note; idx: number; color: string; text: string } | { kind: "loose"; note: Note };

export function NotesBook({ book: bookIn, books, openNote, onBack, onDeleted }: { book: Book; books: Book[]; openNote?: string; onBack: () => void; onDeleted: () => void }) {
  const sb = supabaseBrowser(); const router = useRouter(); const [book, setBook] = useState(bookIn); const [editing, setEditing] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]); const [loaded, setLoaded] = useState(false);
    const [sel, setSel] = useState<Set<string> | null>(null); const [sheet, setSheet] = useState<Target | null>(null); const [picker, setPicker] = useState<null | { act: "copy" | "move"; t: Target }>(null);
  const [send, setSend] = useState<null | { title: string; build: () => unknown }>(null);
  const [msg, setMsg] = useState(""); const [prog, setProg] = useState<{ pct: number; label: string } | null>(null); const [menu, setMenu] = useState(false);
  const active = useRef<string | null>(null); const [actId, setActId] = useState<string | null>(null); const editors = useRef(new Map<string, Ed>());
  const wrap = useRef<HTMLDivElement>(null);
  const load = useCallback(async () => { const { data } = await sb.from("notes").select(COLS).eq("book_id", book.id).order("created_at", { ascending: true }); setNotes((data ?? []) as Note[]); setLoaded(true); }, [sb, book.id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (loaded && openNote) document.getElementById(`pg-${openNote}`)?.scrollIntoView({ block: "start" }); }, [loaded, openNote]);
  const pages = notes.filter((n) => !n.sticky), loose = notes.filter((n) => n.sticky);
  useEffect(() => { // old standalone stickies get pasted onto the last page
    if (!loaded || !loose.length) return;
    (async () => {
      let host = pages[pages.length - 1]; const { data: u } = await sb.auth.getUser();
      if (!host) { const { data } = await sb.from("notes").insert({ user_id: u.user!.id, book_id: book.id, sticky: false, color: "yellow", title: "" }).select(COLS).single(); host = data as Note; }
      const add = loose.map((n) => stickyHtml(htmlToText(n.html).slice(0, 400) || "Sticky", n.color)).join(" ");
      await sb.from("notes").update({ html: `${host.html || ""}<p>${add}</p>` }).eq("id", host.id);
      await sb.from("notes").delete().in("id", loose.map((n) => n.id)); load();
    })();
  }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  const free = useFree(); const [limit, setLimit] = useState("");
  const stickyFull = () => free && notes.reduce((a, n) => a + (n.sticky ? 1 : stickyList(editors.current.get(n.id)?.html?.() ?? n.html).length), 0) >= 1;
  const addPage = async () => { if (free && pages.length >= 1) { setLimit("Without a plan you can keep one page."); return; } const { data: u } = await sb.auth.getUser(); const { data } = await sb.from("notes").insert({ user_id: u.user!.id, book_id: book.id, sticky: false, color: "yellow", title: "" }).select(COLS).single(); if (data) { setNotes((n) => [...n, data as Note]); setTimeout(() => document.getElementById(`pg-${(data as Note).id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); } };
  const flush = () => editors.current.forEach((e) => e.save());
  const bookPayload = async () => { flush(); const { data } = await sb.from("notes").select("title,html,sticky,color").eq("book_id", book.id).order("created_at"); return { book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: (data ?? []).slice(0, 200) }; };
  const payloadOf = (list: Note[]) => ({ book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: list.slice(0, 200).map((n) => ({ title: n.title, html: htmlOf(n), sticky: n.sticky, color: n.color })) });
  const htmlOf = (n: Note) => { const e = editors.current.get(n.id); return e ? e.html() : n.html; };
  const quiz = async (list: Note[], title: string) => {
    setMsg(""); flush(); const t = list.map((n) => htmlToText(cleanHtml(htmlOf(n))) + " " + stickyList(htmlOf(n)).map((s) => s.text).join(". ")).join("\n\n");
    if (t.trim().length < 200) { setMsg("That is too short to quiz on. Write a little more."); return; }
    setProg({ pct: 20, label: "Reading your notes" }); await tick(); setProg({ pct: 55, label: "Picking the best sentences" }); await tick();
    const { qs, cards } = buildFromText(t, 50); if (!qs.length && !cards.length) { setProg(null); setMsg("Could not find full sentences to build from."); return; }
    setProg({ pct: 85, label: `Writing ${qs.length} questions` });
    const { data, error } = await sb.rpc("text_set_save", { p_title: title.slice(0, 80), p_module: (book.module_code ?? "").slice(0, 12), p_body: t.slice(0, 400000), p_qs: qs, p_cards: cards });
    setProg(null); if (error || !data) { setMsg("Could not make the quiz. Try again."); return; } router.push(`/blitz/mine/${data as string}`);
  };
  const copyTo = async (to: string, t: Target, move: boolean) => {
    const { data: u } = await sb.auth.getUser(); flush();
    if (t.kind === "sticky") { await sb.from("notes").insert({ user_id: u.user!.id, book_id: to, sticky: true, color: t.color, title: "", html: `<p>${t.text.replace(/</g, "&lt;")}</p>` }); if (move) removeInline(t); }
    else if (move) { await sb.from("notes").update({ book_id: to }).eq("id", t.note.id); setNotes((n) => n.filter((x) => x.id !== t.note.id)); }
    else await sb.from("notes").insert({ user_id: u.user!.id, book_id: to, sticky: t.note.sticky, color: t.note.color, title: t.note.title, html: htmlOf(t.note) });
    setPicker(null); setSheet(null); setMsg(`${move ? "Moved" : "Copied"} to ${books.find((b) => b.id === to)?.title ?? "the notebook"}`);
  };
  const removeInline = (t: Extract<Target, { kind: "sticky" }>) => { editors.current.get(t.note.id)?.take(t.idx); };
  const dropSticky = (fromId: string, idx: number, x: number, y: number) => {
    let toId: string | undefined; let rect: DOMRect | undefined;
    for (const el of document.elementsFromPoint(x, y)) { if (el.closest(".sn-chip")) continue; const st = el.closest<HTMLElement>("[data-stage]"); if (st) { toId = st.dataset.stage; rect = st.getBoundingClientRect(); break; } }
    if (!toId || !rect) return;
    const nx = Math.max(5, Math.min(95, ((x - rect.left) / rect.width) * 100)), ny = Math.max(4, Math.min(96, ((y - rect.top) / rect.height) * 100));
    if (toId === fromId) { editors.current.get(fromId)?.update(idx, { x: nx, y: ny }); return; }
    const s = editors.current.get(fromId)?.take(idx); const to = editors.current.get(toId); if (s && to) to.add({ ...s, x: nx, y: ny });
  };
  const delSelected = async () => { if (!sel || !sel.size) return; if (!confirm(`Delete ${sel.size} page${sel.size === 1 ? "" : "s"}? This cannot be undone.`)) return; const ids = [...sel]; await sb.from("notes").delete().in("id", ids); setNotes((n) => n.filter((x) => !sel.has(x.id))); setSel(new Set()); setMsg(`Deleted ${ids.length} page${ids.length === 1 ? "" : "s"}`); };
  const delTarget = async (t: Target) => {
    if (t.kind === "sticky") { removeInline(t); setSheet(null); return; }
    if (!confirm(t.kind === "page" ? "Delete this page?" : "Delete this sticky?")) return;
    await sb.from("notes").delete().eq("id", t.note.id); setNotes((n) => n.filter((x) => x.id !== t.note.id)); setSheet(null);
  };
  const delBook = async () => { if (!confirm(`Delete "${book.title}" and all its pages?`)) return; await sb.from("note_books").delete().eq("id", book.id); onDeleted(); };
  const tog = (id: string) => setSel((p) => { const n = new Set(p ?? []); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (<div ref={wrap} className="bk-wrap space-y-3" style={{ ["--bk-edge" as string]: (NOTE_COLORS[book.color] ?? NOTE_COLORS.blue).edge }}>
    <div className="flex items-center gap-3"><button type="button" aria-label="Back to notebooks" onClick={() => { flush(); onBack(); }} className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></button>
      <div className="min-w-0 flex-1"><h1 className="text-xl truncate">{book.title}</h1><p className="text-xs font-bold text-muted">{book.module_code ?? "General"} · {pages.length} page{pages.length === 1 ? "" : "s"}</p></div>
      <button type="button" aria-label="Edit notebook" onClick={() => setEditing(true)} className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted shrink-0"><Icon name="gear" size={20} /></button>
      <button type="button" onClick={() => setMenu(true)} className={pill} style={{ color: "var(--color-info)" }}><Icon name="share" size={18} />Share book</button></div>
    <div className="grid grid-cols-2 gap-3" role="toolbar" aria-label="Book tools">
      <button type="button" onClick={() => setSel(sel ? null : new Set())} className="bk-tool" aria-pressed={!!sel}><span className="bk-ico"><Icon name="check" size={22} /></span><span>{sel ? "Done" : "Select pages"}</span></button>
      <button type="button" onClick={() => quiz(pages, `${book.title} quiz`)} className="bk-tool"><span className="bk-ico"><Icon name="bulb" size={22} /></span><span>Quiz the book</span></button></div>
    {msg && <p className="text-sm font-black" role="status" style={{ color: "var(--color-info)" }}>{msg}</p>}
    {prog && <MakingBar pct={prog.pct} label={prog.label} />}
    {!loaded ? <p className="text-center font-bold text-muted py-8">Loading...</p> : <>
      {pages.map((n, k) => <PageEditor key={n.id} note={n} num={k + 1} paper={book.paper} dark={false} selecting={sel ? sel.has(n.id) : null} onSelect={() => tog(n.id)} onMenu={() => setSheet({ kind: "page", note: n })}
        onSticky={(idx, color, text) => (idx < 0 && stickyFull() ? setLimit("Without a plan you can keep one sticky note.") : setSheet({ kind: "sticky", note: n, idx, color, text }))} onDrop={dropSticky} isActive={(actId ?? pages[0]?.id) === n.id} onActive={() => { active.current = n.id; setActId(n.id); }} register={(e) => { if (e) editors.current.set(n.id, e); else editors.current.delete(n.id); }} />)}
      <button type="button" onClick={addPage} className="w-full rounded-2xl border-2 border-dashed border-line min-h-14 font-black text-info inline-flex items-center justify-center gap-2"><Icon name="plus" size={18} />Add page</button>
      <button type="button" onClick={delBook} className="w-full min-h-11 font-black text-bad">Delete notebook</button>
      <div className="h-16" /></>}
    {sel && <div className="bk-bar">
      <span className="bk-count">{sel.size ? `${sel.size} selected` : "Tap the circle on each page"}</span>
      <div className="bk-acts">
        <button type="button" className="bk-act" aria-label="Select all pages" onClick={() => setSel(new Set(pages.map((n) => n.id)))}><Icon name="check" size={20} /><span>All</span></button>
        <button type="button" className="bk-act" aria-label="Send selected pages" disabled={!sel.size} onClick={() => setSend({ title: `${book.title} (${sel.size} pages)`, build: () => payloadOf(pages.filter((n) => sel.has(n.id))) })}><Icon name="share" size={20} /><span>Send</span></button>
        <button type="button" className="bk-act" aria-label="Make a quiz from selected pages" disabled={!sel.size} onClick={() => quiz(pages.filter((n) => sel.has(n.id)), `${book.title} quiz`)}><Icon name="bulb" size={20} /><span>Quiz</span></button>
        <button type="button" className="bk-act del" aria-label="Delete selected pages" disabled={!sel.size} onClick={delSelected}><Icon name="trash" size={20} /><span>Delete</span></button></div></div>}
    {editing && <Sheet title="Edit notebook" onClose={() => setEditing(false)}><BookEdit book={book} onSave={async (v) => { await sb.from("note_books").update(v).eq("id", book.id); setBook({ ...book, ...v }); setEditing(false); }} /></Sheet>}
    {menu && <Sheet title="Share this book" onClose={() => setMenu(false)}>
      <Row label="Send the whole book to a friend" onClick={() => { setMenu(false); setSend({ title: book.title, build: bookPayload }); }} />
      <Row label="Pick pages to share" onClick={() => { setMenu(false); setSel(new Set()); }} /></Sheet>}
    {limit && <FreeLimit text={limit} onClose={() => setLimit("")} />}
    {send && <SendToFriends kind="book" title={send.title} onClose={() => setSend(null)} build={send.build as () => Promise<unknown>} />}
    {sheet && sheet.kind === "sticky" && !picker && <StickyZoom t={sheet} many={books.length > 1 && sheet.idx >= 0}
      onSave={(text, color) => { const e = editors.current.get(sheet.note.id); if (e && text.trim()) { if (sheet.idx < 0) e.add({ c: color, t: text }); else e.update(sheet.idx, { t: text, c: color }); } else if (e && sheet.idx >= 0) e.take(sheet.idx); setSheet(null); }}
      onSend={(text, color) => { setSheet(null); setSend({ title: "Sticky note", build: () => ({ book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: [{ title: "", html: `<p>${text.replace(/</g, "&lt;")}</p>`, sticky: true, color }] }) }); }}
      onCopy={() => setPicker({ act: "copy", t: sheet })} onMove={() => setPicker({ act: "move", t: sheet })} onDelete={() => { removeInline(sheet); setSheet(null); }} />}
    {sheet && sheet.kind !== "sticky" && !picker && <Sheet title={sheet.kind === "page" ? `Page ${pages.findIndex((p) => p.id === sheet.note.id) + 1}` : "Sticky note"} onClose={() => setSheet(null)}>
      {sheet.kind === "loose" && <StickyEdit t={{ kind: "sticky", note: sheet.note, idx: 0, color: sheet.note.color, text: htmlToText(sheet.note.html) }} onSave={async (text, color) => { await sb.from("notes").update({ html: `<p>${text.replace(/</g, "&lt;")}</p>`, color }).eq("id", sheet.note.id); setSheet(null); load(); }} />}
      <Row label="Send to a friend" onClick={() => { const t = sheet; setSheet(null); setSend({ title: t.note.title || book.title, build: () => payloadOf([t.note]) }); }} />
      {books.length > 1 && <Row label="Copy to another notebook" onClick={() => setPicker({ act: "copy", t: sheet })} />}
      {books.length > 1 && <Row label="Move to another notebook" onClick={() => setPicker({ act: "move", t: sheet })} />}
      {sheet.kind === "page" && <Row label="Quiz me on this page" onClick={() => { const n = sheet.note; setSheet(null); quiz([n], n.title || `${book.title} page`); }} />}
      <Row label={sheet.kind === "page" ? "Delete page" : "Delete sticky"} tone="var(--color-bad)" onClick={() => delTarget(sheet)} /></Sheet>}
    {picker && <Sheet title={`${picker.act === "copy" ? "Copy" : "Move"} to which notebook?`} onClose={() => setPicker(null)}>
      {books.filter((b) => b.id !== book.id).map((b) => <Row key={b.id} label={b.title} onClick={() => copyTo(b.id, picker.t, picker.act === "move")} />)}</Sheet>}
  </div>);
}

function BookEdit({ book, onSave }: { book: Book; onSave: (v: { title: string; color: string; paper: Book["paper"] }) => void }) {
  const [title, setTitle] = useState(book.title); const [color, setColor] = useState(book.color); const [paper, setPaper] = useState(book.paper);
  return (<div className="space-y-3">
    <input value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} aria-label="Notebook name" className="input w-full" />
    <p className="text-xs font-black text-muted uppercase tracking-widest">Colour</p>
    <div className="flex gap-3">{COLORS.map((k) => <button key={k} type="button" aria-label={k} onClick={() => setColor(k)} className="size-10 rounded-full border-4" style={{ background: NOTE_COLORS[k].edge, borderColor: color === k ? "var(--color-ink)" : "transparent" }} />)}</div>
    <p className="text-xs font-black text-muted uppercase tracking-widest">Paper</p>
    <div className="grid grid-cols-3 gap-2">{(["lined", "plain", "grid"] as const).map((p) => <button key={p} type="button" onClick={() => setPaper(p)} className="rounded-xl border-2 h-16 text-xs font-black uppercase" style={{ borderColor: paper === p ? "var(--color-info)" : "var(--color-line)", background: "var(--color-paper)", backgroundImage: LINES[p], color: "var(--color-ink)" }}>{p}</button>)}</div>
    <button type="button" disabled={!title.trim()} onClick={() => onSave({ title: title.trim(), color, paper })} className="w-full rounded-2xl min-h-12 font-black text-white disabled:opacity-50" style={{ background: "var(--color-ok)" }}>Save</button></div>);
}

function StickyEdit({ t, onSave }: { t: { text: string; color: string; kind?: string; note?: Note; idx?: number }; onSave: (text: string, color: string) => void }) {
  const stickyMax = useFree() ? 100 : 400;
  const [text, setText] = useState(t.text); const [color, setColor] = useState(t.color);
  const c = NOTE_COLORS[color] ?? NOTE_COLORS.yellow;
  return (<div className="space-y-3"><textarea value={text} maxLength={stickyMax} onChange={(e) => setText(e.target.value)} aria-label="Sticky note text" rows={4} className="w-full rounded-xl p-3 font-bold outline-none" style={{ background: c.bg, color: "#1f2933" }} />
    <div className="flex gap-2">{COLORS.map((k) => <button key={k} type="button" aria-label={k} onClick={() => setColor(k)} className="size-8 rounded-full border-4" style={{ background: NOTE_COLORS[k].bg, borderColor: color === k ? "var(--color-ink)" : NOTE_COLORS[k].edge }} />)}</div>
    <button type="button" onClick={() => onSave(text, color)} className="w-full rounded-2xl min-h-12 font-black text-white" style={{ background: "var(--color-ok)" }}>Save sticky</button></div>);
}

function StickyZoom({ t, many, onSave, onSend, onCopy, onMove, onDelete }: { t: { text: string; color: string }; many: boolean; onSave: (text: string, color: string) => void; onSend: (text: string, color: string) => void; onCopy: () => void; onMove: () => void; onDelete: () => void }) {
  const stickyMax = useFree() ? 100 : 400;
  const [text, setText] = useState(t.text); const [color, setColor] = useState(t.color); const ta = useRef<HTMLTextAreaElement>(null);
  const c = NOTE_COLORS[color] ?? NOTE_COLORS.yellow; const btn = "rounded-xl border-2 px-3 min-h-10 font-black text-sm";
  useEffect(() => { const id = setTimeout(() => ta.current?.focus(), 220); return () => clearTimeout(id); }, []);
  return createPortal(<div className="fixed inset-0 z-[150] grid place-items-center p-5 bg-black/55" onClick={() => onSave(text, color)}>
    <div role="dialog" aria-label="Sticky note" className="sn-zoom w-full max-w-sm" style={{ background: c.bg }} onClick={(e) => e.stopPropagation()}>
      <textarea ref={ta} value={text} maxLength={stickyMax} onChange={(e) => setText(e.target.value)} placeholder="Write on your sticky note" aria-label="Sticky note text" className="sn-zoom-text" />
      <div className="flex items-center gap-2">{COLORS.map((k) => <button key={k} type="button" aria-label={k} onClick={() => setColor(k)} className="size-8 rounded-full border-4" style={{ background: NOTE_COLORS[k].bg, borderColor: color === k ? "#1f2933" : NOTE_COLORS[k].edge }} />)}
        <button type="button" onClick={() => onSave(text, color)} className="ml-auto rounded-xl px-5 min-h-10 font-black text-white" style={{ background: "#1f2933" }}>Done</button></div>
      <div className="flex flex-wrap gap-2 pt-1" style={{ color: "#1f2933" }}>
        <button type="button" className={btn} style={{ borderColor: "#1f293366" }} onClick={() => onSend(text, color)}>Send</button>
        {many && <button type="button" className={btn} style={{ borderColor: "#1f293366" }} onClick={onCopy}>Copy to book</button>}
        {many && <button type="button" className={btn} style={{ borderColor: "#1f293366" }} onClick={onMove}>Move to book</button>}
        <button type="button" className={`${btn} ml-auto`} style={{ borderColor: "#B91C1C", color: "#B91C1C" }} onClick={onDelete}>Delete</button></div>
    </div></div>, document.body);
}

type SR = { start(): void; stop(): void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

function PageEditor({ note, num, paper, dark, selecting, onSelect, onMenu, onSticky, onDrop, onActive, isActive, register }: { note: Note; num: number; paper: Book["paper"]; dark: boolean; selecting: boolean | null; onSelect: () => void; onMenu: () => void; onSticky: (idx: number, color: string, text: string) => void; onDrop: (id: string, idx: number, x: number, y: number) => void; onActive: () => void; isActive: boolean; register: (e: Ed | null) => void }) {
  const sb = supabaseBrowser(); const ref = useRef<HTMLDivElement>(null); const stage = useRef<HTMLDivElement>(null); const [title, setTitle] = useState(note.title); const [state, setState] = useState<"saved" | "saving">("saved");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null); const titleRef = useRef(title); titleRef.current = title;
  const [focus, setFocus] = useState(false); const [live, setLive] = useState(""); const [listening, setListening] = useState(false); const rec = useRef<SR | null>(null);
  const [stk, setStk] = useState<Sticky[]>([]); const stkRef = useRef<Sticky[]>([]); const setS = (n: Sticky[]) => { stkRef.current = n; setStk(n); };
  const drag = useRef<{ i: number; sx: number; sy: number; moved: boolean } | null>(null); const [dragging, setDragging] = useState<{ i: number; x: number; y: number } | null>(null);
  const fullHtml = () => { const c = ref.current?.cloneNode(true) as HTMLElement | undefined; c?.querySelectorAll(".live-int").forEach((g) => g.remove()); return joinStickies(cleanHtml((c?.innerHTML ?? "").replace(/\u200B/g, "")), stkRef.current); };
  const doSave = useCallback(async () => { if (timer.current) clearTimeout(timer.current); timer.current = null; if (!ref.current) return; await sb.from("notes").update({ title: titleRef.current.slice(0, 80), html: fullHtml(), updated_at: new Date().toISOString() }).eq("id", note.id); setState("saved"); }, [sb, note.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Without a plan a page holds five lines. Anything that would pass that is put back.
  const free = useFree(); const good = useRef({ html: note.html, len: 0 }); const [tooLong, setTooLong] = useState(false);
  const fits = () => {
    const el = ref.current; if (!el || !free) return true;
    const range = document.createRange(); range.selectNodeContents(el);
    const line = parseFloat(getComputedStyle(el).lineHeight) || 28, len = el.innerText.replace(/\s+$/, "").length;
    if ((range.getBoundingClientRect().height > line * 5.6 || len > 300) && len > good.current.len) {
      el.innerHTML = good.current.html; const end = document.createRange(); end.selectNodeContents(el); end.collapse(false);
      const sel = window.getSelection(); sel?.removeAllRanges(); sel?.addRange(end); lastR.current = end; setTooLong(true); return false;
    }
    good.current = { html: el.innerHTML, len }; return true;
  };
  useEffect(() => { if (free && ref.current) good.current = { html: ref.current.innerHTML, len: ref.current.innerText.replace(/\s+$/, "").length }; }, [free]);
  const save = () => { if (!fits()) return; setState("saving"); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(doSave, 700); };
  const spot = () => ({ x: 82, y: 9 + (stkRef.current.length % 7) * 12 });
  const api: Ed = { save: doSave, html: fullHtml, add: (s) => { setS([...stkRef.current, { ...spot(), ...s }]); save(); return stkRef.current.length - 1; }, take: (i) => { const s = stkRef.current[i]; if (!s) return undefined; setS(stkRef.current.filter((_, k) => k !== i)); save(); return s; }, update: (i, p) => { setS(stkRef.current.map((s, k) => (k === i ? { ...s, ...p } : s))); save(); } };
  useEffect(() => { const sp = splitStickies(cleanHtml(note.html)); if (ref.current) ref.current.innerHTML = sp.text; setS(sp.stickies.filter((x) => x.t.trim())); register(api); return () => { want.current = false; rec.current?.stop(); void doSave(); register(null); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Where the cursor was last, kept so dictation lands there even when the keyboard is down and the page is not focused.
  const lastR = useRef<Range | null>(null);
  const [act, setAct] = useState({ b: false, i: false, u: false, h: false });
  const inMark = () => { const sl = window.getSelection(); const n = sl?.anchorNode; const el = n && (n.nodeType === 1 ? (n as Element) : n.parentElement); return (el && ref.current?.contains(el) ? el.closest("mark") : null) as HTMLElement | null; };
  const refreshAct = () => { const sl = window.getSelection(); if (!sl || !sl.rangeCount || !ref.current?.contains(sl.anchorNode)) return; const q = (c: string) => { try { return document.queryCommandState(c); } catch { return false; } }; const n = { b: q("bold"), i: q("italic"), u: q("underline"), h: !!inMark() }; setAct((o) => (o.b === n.b && o.i === n.i && o.u === n.u && o.h === n.h ? o : n)); };
  useEffect(() => { const f = () => { const sl = window.getSelection(); if (sl && sl.rangeCount && ref.current?.contains(sl.anchorNode)) lastR.current = sl.getRangeAt(0).cloneRange(); refreshAct(); }; document.addEventListener("selectionchange", f); return () => document.removeEventListener("selectionchange", f); }, []);
  const rangeNow = () => { const el = ref.current!; const r = lastR.current && el.contains(lastR.current.startContainer) ? lastR.current : (() => { const x = document.createRange(); x.selectNodeContents(el); x.collapse(false); return x; })(); return r; };
  const insertHere = (html: string) => {
    const el = ref.current; if (!el) return; dropGhost(); const r = rangeNow(); r.deleteContents();
    const t = document.createElement("template"); t.innerHTML = html; const frag = t.content; const last = frag.lastChild; r.insertNode(frag);
    if (last) { const n = document.createRange(); n.setStartAfter(last); n.collapse(true); lastR.current = n; if (document.activeElement === el) { const sl = window.getSelection(); sl?.removeAllRanges(); sl?.addRange(n); } }
    save();
  };
  const addSticky = (text: string) => { api.add({ c: "yellow", t: free ? text.slice(0, 100) : text, ...spot() }); };
  const pasteSticky = () => onSticky(-1, "yellow", "");
  const chipDown = (e: React.PointerEvent<HTMLElement>, i: number) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { i, sx: e.clientX, sy: e.clientY, moved: false }; };
  const chipMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d) return; if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return; d.moved = true; setDragging({ i: d.i, x: e.clientX, y: e.clientY });
    if (e.clientY < 120) window.scrollBy(0, -18); else if (e.clientY > window.innerHeight - 180) window.scrollBy(0, 18);
  };
  const chipUp = (e: React.PointerEvent<HTMLElement>) => { const d = drag.current; drag.current = null; setDragging(null); if (!d) return; if (!d.moved) { const s = stkRef.current[d.i]; if (s) onSticky(d.i, s.c, s.t); return; } onDrop(note.id, d.i, e.clientX, e.clientY); };
  const cmd = (c: string, v?: string) => { ref.current?.focus(); if (lastR.current && document.activeElement === ref.current && !window.getSelection()?.rangeCount) { const sl = window.getSelection(); sl?.removeAllRanges(); sl?.addRange(lastR.current); } document.execCommand(c, false, v); save(); refreshAct(); };
  const hl = () => {
    ref.current?.focus(); const sl = window.getSelection(); if (!sl) return;
    if (!sl.rangeCount && lastR.current) { sl.removeAllRanges(); sl.addRange(lastR.current); }
    if (!sl.rangeCount) return;
    const m = inMark();
    if (sl.isCollapsed) {
      // Typing mode: switch highlight on or off for what is typed next, until it is switched off.
      const z = document.createTextNode("\u200B");
      if (m) { m.after(z); } else { const mk = document.createElement("mark"); mk.appendChild(z); const r = sl.getRangeAt(0); r.insertNode(mk); }
      const r2 = document.createRange(); if (m) { r2.setStart(z, 1); } else { r2.setStart(z, 1); } r2.collapse(true); sl.removeAllRanges(); sl.addRange(r2); lastR.current = r2;
    } else if (m) {
      const t = sl.toString(); document.execCommand("insertText", false, t);
    } else {
      const t = sl.toString(); if (t) document.execCommand("insertHTML", false, `<mark>${t.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</mark>`);
    }
    save(); refreshAct();
  };
  // The words being heard appear on the paper itself, at the cursor, in grey until they are final.
  const ghost = useRef<HTMLSpanElement | null>(null);
  const dropGhost = () => { ghost.current?.remove(); ghost.current = null; };
  const showGhost = (t: string) => {
    const el = ref.current; if (!el) return;
    if (!ghost.current || !el.contains(ghost.current)) {
      const g = document.createElement("span"); g.className = "live-int"; g.contentEditable = "false"; ghost.current = g;
      const r = rangeNow().cloneRange(); r.collapse(false); r.insertNode(g);
    }
    ghost.current.textContent = t;
  };
  const want = useRef(false); const [railOpen, setRailOpen] = useState(false);
  // The tools button slides along the left or right edge of the screen and tucks half into it, like a side widget. Its place is remembered.
  const [railPos, setRailPos] = useState<{ y: number; side: "l" | "r"; x?: number }>(() => { try { const v = JSON.parse(localStorage.getItem("xs-rail2") ?? "null"); return v && typeof v.y === "number" ? v : { y: 132, side: "r" }; } catch { return { y: 132, side: "r" }; } });
  const rd = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const railDown = (e: React.PointerEvent<HTMLElement>) => { const b = e.currentTarget.getBoundingClientRect(); e.currentTarget.setPointerCapture(e.pointerId); rd.current = { sx: e.clientX, sy: e.clientY, ox: b.left, oy: b.top, moved: false }; };
  const railMove = (e: React.PointerEvent<HTMLElement>) => { const d = rd.current; if (!d) return; if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 8) return; d.moved = true; setRailPos((p) => ({ ...p, x: Math.max(0, Math.min(window.innerWidth - 44, d.ox + e.clientX - d.sx)), y: Math.max(60, Math.min(window.innerHeight - 160, d.oy + e.clientY - d.sy)) })); };
  const railUp = () => { const d = rd.current; rd.current = null; if (!d) return; if (!d.moved) { setRailOpen((v) => !v); return; } setRailPos((p) => { const n = { y: p.y, side: ((p.x ?? 0) + 22 < window.innerWidth / 2 ? "l" : "r") as "l" | "r" }; try { localStorage.setItem("xs-rail2", JSON.stringify(n)); } catch { /* ignore */ } return n; }); };
  const begin = () => {
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }; const C = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!C) { want.current = false; setLive("Voice notes are not supported in this browser. Try Chrome or Safari."); return; }
    if (rec.current) { const o = rec.current as SR & { onend: unknown; onresult: unknown; onerror: unknown }; o.onend = null; o.onresult = null; o.onerror = null; try { o.stop(); } catch { /* ignore */ } }
    const r = new C(); r.continuous = true; r.interimResults = true; r.lang = "en-GB"; rec.current = r;
    // Some phones send every result again with the new words added on the end. Keep the words already written and add only what is new.
    const said: string[] = []; const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]; const txt = res[0].transcript;
        if (res.isFinal) {
          dropGhost(); const words = txt.trim().split(/\s+/).filter(Boolean); let k = 0;
          while (k < words.length && k < said.length && norm(words[k]) === norm(said[k])) k++;
          const fresh = words.slice(k);
          if (k < said.length && k < words.length) { /* a different sentence: write all of it */ said.length = 0; fresh.splice(0, fresh.length, ...words); }
          if (!fresh.length) continue;
          said.push(...fresh);
          const f = formatSpoken(fresh.join(" "), true); if (f.html) insertHere(f.html); f.stickies.forEach(addSticky);
        } else interim += txt;
      }
      if (interim) showGhost(interim); else dropGhost();
    };
    // The phone ends a recognition after a pause or when the keyboard goes down: carry on until the person presses stop.
    r.onend = () => { dropGhost(); if (rec.current !== r) return; if (want.current && !document.hidden) setTimeout(() => { if (want.current && rec.current === r) begin(); }, 250); else if (!want.current) { setListening(false); setLive(""); } };
    r.onerror = (e) => { if (e.error === "not-allowed") { want.current = false; setListening(false); setLive("Allow the microphone to use voice notes."); } };
    try { r.start(); } catch { /* already running */ }
  };
  const toggleMic = () => {
    if (listening) { want.current = false; rec.current?.stop(); setListening(false); dropGhost(); void doSave(); return; }
    want.current = true; setListening(true); setLive(""); begin();
  };
  useEffect(() => {
    const vis = () => { if (document.hidden) { void doSave(); } else if (want.current) begin(); };
    const hide = () => { void doSave(); };
    document.addEventListener("visibilitychange", vis); window.addEventListener("pagehide", hide);
    return () => { document.removeEventListener("visibilitychange", vis); window.removeEventListener("pagehide", hide); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const tb = "grid size-9 place-items-center rounded-lg border-2 border-line font-black shrink-0";
  return (<section id={`pg-${note.id}`} className={`bk-page ${dark ? "dark" : ""}`} style={selecting ? { outline: "3px solid var(--color-ok)" } : undefined}>
    <div className="bk-head">{selecting !== null && <button type="button" role="checkbox" aria-checked={selecting} aria-label={`Select page ${num}`} onClick={onSelect} className="grid size-7 place-items-center rounded-full border-2 shrink-0" style={selecting ? { background: "var(--color-ok)", borderColor: "var(--color-ok)", color: "#fff" } : { borderColor: "var(--color-line)" }}>{selecting && <Icon name="check" size={14} />}</button>}
      <input className="pg-title" value={title} maxLength={80} placeholder="Page title" aria-label={`Page ${num} title`} onChange={(e) => { setTitle(e.target.value); titleRef.current = e.target.value; save(); }} />
      <span className="text-[11px] font-bold text-muted">{state === "saving" ? "Saving" : ""}</span>
      <button type="button" className="pg-btn" aria-label="Add a sticky note to this page" title="Add sticky note" onClick={pasteSticky} style={{ color: "#B08D00" }}><Icon name="plus" size={18} /></button>
      <button type="button" className="pg-btn" aria-label="Page options" onClick={onMenu}><Icon name="share" size={18} /></button></div>
    {isActive && typeof document !== "undefined" && createPortal(<div className="bk-rail" data-open={railOpen ? "1" : undefined} data-side={railPos.side} style={railPos.x !== undefined ? { left: railPos.x, top: railPos.y, right: "auto", alignItems: "flex-start" } : railPos.side === "l" ? { left: 0, right: "auto", top: railPos.y, alignItems: "flex-start" } : { top: railPos.y }}>
      <button type="button" className="bk-rail-tab" aria-label={railOpen ? "Hide tools" : "Show tools"} aria-expanded={railOpen} onMouseDown={(e) => e.preventDefault()} onPointerDown={railDown} onPointerMove={railMove} onPointerUp={railUp} style={{ touchAction: "none", borderRadius: 14, borderRight: "2px solid var(--color-line)", ...(listening ? { background: "var(--color-bad)", color: "#fff", borderColor: "var(--color-bad)" } : {}) }}>{listening ? <Icon name="mic" size={18} /> : <b>Aa</b>}</button>
      {railOpen && <div className="bk-rail-menu" role="toolbar" aria-label="Format">
      <button type="button" className={tb} aria-label={listening ? "Stop voice note" : "Start voice note"} onMouseDown={(e) => e.preventDefault()} onClick={toggleMic} style={listening ? { background: "var(--color-bad)", color: "#fff", borderColor: "var(--color-bad)" } : { color: "var(--color-info)" }}><Icon name="mic" size={16} /></button>
      <button type="button" className={tb} aria-label="Bold" style={act.b ? { background: "#DDF4FF", borderColor: "#1CB0F6" } : undefined} aria-pressed={act.b} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("bold")}><b>B</b></button>
      <button type="button" className={tb} aria-label="Italic" style={act.i ? { background: "#DDF4FF", borderColor: "#1CB0F6" } : undefined} aria-pressed={act.i} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("italic")}><i>I</i></button>
      <button type="button" className={tb} aria-label="Underline" style={act.u ? { background: "#DDF4FF", borderColor: "#1CB0F6" } : undefined} aria-pressed={act.u} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("underline")}><u>U</u></button>
      <button type="button" className={tb} aria-label="Highlight" style={act.h ? { background: "#DDF4FF", borderColor: "#1CB0F6" } : undefined} aria-pressed={act.h} onMouseDown={(e) => e.preventDefault()} onClick={hl}><span style={{ background: "#FFE66D", color: "#222", padding: "0 4px", borderRadius: 3 }}>H</span></button>
      <button type="button" className={tb} aria-label="Heading" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("formatBlock", "H3")}>H</button>
      <button type="button" className={tb} aria-label="Bullet list" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("insertUnorderedList")}>&bull;</button>
      <button type="button" className="grid place-items-center rounded-lg border-2 shrink-0" aria-label="Add a sticky note" onMouseDown={(e) => e.preventDefault()} onClick={pasteSticky} style={{ background: "#FFF3B0", color: "#3a2b00", borderColor: "#E6CF55" }}><Icon name="plus" size={16} /></button></div>}
    </div>, document.body)}
    {/supported|Allow/.test(live) ? <div className="bk-live" role="status">{live}</div> : null}
    <div ref={stage} data-stage={note.id} className="bk-stage">
      {tooLong && <p role="alert" className="px-3 text-xs font-black text-bad">Without a plan a page holds 5 lines.</p>}
      <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label={`Page ${num} text`} className="note-body outline-none"
        onInput={save} onFocus={() => { setFocus(true); onActive(); }} onBlur={() => setTimeout(() => setFocus(false), 250)}
        style={{ background: dark ? "none" : `${LINES[paper]}`, backgroundAttachment: "local", lineHeight: paper === "lined" ? "30px" : "1.7", color: dark ? "#e8ecf3" : "var(--color-ink)", touchAction: "pan-y" }} />
      {stk.map((s, i) => { const c = NOTE_COLORS[s.c] ?? NOTE_COLORS.yellow; const on = dragging?.i === i;
        return <button key={i} type="button" aria-label={`Sticky note: ${s.t || "empty"}. Tap to open, drag to move`} className={`sn-chip ${on ? "drag" : ""}`}
          onPointerDown={(e) => chipDown(e, i)} onPointerMove={chipMove} onPointerUp={chipUp} onPointerCancel={() => { drag.current = null; setDragging(null); }}
          style={on ? { background: c.bg, left: dragging!.x, top: dragging!.y } : { background: c.bg, left: `${s.x}%`, top: `${s.y}%` }}>{s.t}</button>; })}
    </div>
    <p className="pg-num">PAGE {num}</p>
  </section>);
}
