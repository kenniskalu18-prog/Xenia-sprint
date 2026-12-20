"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Icon } from "@/components/Icons";
import { MakingBar, tick } from "@/components/MakingBar";
import { SendToFriends } from "@/components/SendToFriends";
import { NOTE_COLORS, cleanHtml, stickyHtml, stickyList } from "@/lib/notes";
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
const Row = ({ label, onClick, tone }: { label: string; onClick: () => void; tone?: string }) => <button type="button" onClick={onClick} className="w-full text-left rounded-2xl border-2 border-line px-4 min-h-12 font-black" style={{ color: tone }}>{label}</button>;

type Target = { kind: "page"; note: Note } | { kind: "sticky"; note: Note; idx: number; color: string; text: string } | { kind: "loose"; note: Note };

export function NotesBook({ book: bookIn, books, openNote, onBack, onDeleted }: { book: Book; books: Book[]; openNote?: string; onBack: () => void; onDeleted: () => void }) {
  const sb = supabaseBrowser(); const router = useRouter(); const [book, setBook] = useState(bookIn); const [editing, setEditing] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]); const [loaded, setLoaded] = useState(false);
    const [sel, setSel] = useState<Set<string> | null>(null); const [sheet, setSheet] = useState<Target | null>(null); const [picker, setPicker] = useState<null | { act: "copy" | "move"; t: Target }>(null);
  const [send, setSend] = useState<null | { title: string; build: () => unknown }>(null);
  const [msg, setMsg] = useState(""); const [prog, setProg] = useState<{ pct: number; label: string } | null>(null); const [menu, setMenu] = useState(false);
  const active = useRef<string | null>(null); const editors = useRef(new Map<string, { el: HTMLDivElement; save: () => void }>());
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
  const addPage = async () => { const { data: u } = await sb.auth.getUser(); const { data } = await sb.from("notes").insert({ user_id: u.user!.id, book_id: book.id, sticky: false, color: "yellow", title: "" }).select(COLS).single(); if (data) { setNotes((n) => [...n, data as Note]); setTimeout(() => document.getElementById(`pg-${(data as Note).id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); } };
  const flush = () => editors.current.forEach((e) => e.save());
  const bookPayload = async () => { flush(); const { data } = await sb.from("notes").select("title,html,sticky,color").eq("book_id", book.id).order("created_at"); return { book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: (data ?? []).slice(0, 200) }; };
  const payloadOf = (list: Note[]) => ({ book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: list.slice(0, 200).map((n) => ({ title: n.title, html: htmlOf(n), sticky: n.sticky, color: n.color })) });
  const htmlOf = (n: Note) => { const e = editors.current.get(n.id); return e ? cleanHtml(e.el.innerHTML) : n.html; };
  const quiz = async (list: Note[], title: string) => {
    setMsg(""); flush(); const t = list.map((n) => htmlToText(cleanHtml(htmlOf(n))) + " " + stickyList(htmlOf(n)).map((s) => s.text).join(". ")).join("\n\n");
    if (t.trim().length < 200) { setMsg("That is too short to quiz on. Write a little more."); return; }
    setProg({ pct: 20, label: "Reading your notes" }); await tick(); setProg({ pct: 55, label: "Picking the best sentences" }); await tick();
    const { qs, cards } = buildFromText(t); if (!qs.length && !cards.length) { setProg(null); setMsg("Could not find full sentences to build from."); return; }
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
  const removeInline = (t: Extract<Target, { kind: "sticky" }>) => { const e = editors.current.get(t.note.id); if (!e) return; const el = e.el.querySelectorAll(".isn")[t.idx]; el?.remove(); e.save(); };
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
        onSticky={(idx, color, text) => setSheet({ kind: "sticky", note: n, idx, color, text })} onActive={() => { active.current = n.id; }} register={(e) => { if (e) editors.current.set(n.id, e); else editors.current.delete(n.id); }} />)}
      <button type="button" onClick={addPage} className="w-full rounded-2xl border-2 border-dashed border-line min-h-14 font-black text-info inline-flex items-center justify-center gap-2"><Icon name="plus" size={18} />Add page</button>
      <button type="button" onClick={delBook} className="w-full min-h-11 font-black text-bad">Delete notebook</button>
      <div className="h-16" /></>}
    {sel && <div className="bk-bar"><span className="flex-1 text-sm font-bold text-muted">{sel.size ? `${sel.size} page${sel.size === 1 ? "" : "s"} selected` : "Tap the circle on each page"}</span>
      <button type="button" className={pill} onClick={() => setSel(new Set(pages.map((n) => n.id)))}>All</button>
      <button type="button" disabled={!sel.size} className="rounded-xl px-4 min-h-10 font-black text-white disabled:opacity-40" style={{ background: "var(--color-info)" }} onClick={() => setSend({ title: `${book.title} (${sel.size} pages)`, build: () => payloadOf(pages.filter((n) => sel.has(n.id))) })}>Send pages</button>
      <button type="button" disabled={!sel.size} className="rounded-xl px-4 min-h-10 font-black text-white disabled:opacity-40" style={{ background: "var(--color-ok)" }} onClick={() => quiz(pages.filter((n) => sel.has(n.id)), `${book.title} quiz`)}>Make quiz</button></div>}
    {editing && <Sheet title="Edit notebook" onClose={() => setEditing(false)}><BookEdit book={book} onSave={async (v) => { await sb.from("note_books").update(v).eq("id", book.id); setBook({ ...book, ...v }); setEditing(false); }} /></Sheet>}
    {menu && <Sheet title="Share this book" onClose={() => setMenu(false)}>
      <Row label="Send the whole book to a friend" onClick={() => { setMenu(false); setSend({ title: book.title, build: bookPayload }); }} />
      <Row label="Pick pages to share" onClick={() => { setMenu(false); setSel(new Set()); }} /></Sheet>}
    {send && <SendToFriends kind="book" title={send.title} onClose={() => setSend(null)} build={send.build as () => Promise<unknown>} />}
    {sheet && !picker && <Sheet title={sheet.kind === "page" ? `Page ${pages.findIndex((p) => p.id === sheet.note.id) + 1}` : "Sticky note"} onClose={() => setSheet(null)}>
      {sheet.kind === "sticky" && <StickyEdit t={sheet} onSave={(text, color) => { const e = editors.current.get(sheet.note.id); const el = e?.el.querySelectorAll<HTMLElement>(".isn")[sheet.idx]; if (el && e) { el.dataset.t = text; el.dataset.c = color; e.save(); } setSheet(null); }} />}
      {sheet.kind === "loose" && <StickyEdit t={{ kind: "sticky", note: sheet.note, idx: 0, color: sheet.note.color, text: htmlToText(sheet.note.html) }} onSave={async (text, color) => { await sb.from("notes").update({ html: `<p>${text.replace(/</g, "&lt;")}</p>`, color }).eq("id", sheet.note.id); setSheet(null); load(); }} />}
      <Row label="Send to a friend" onClick={() => { const t = sheet; setSheet(null); setSend({ title: t.kind === "page" ? (t.note.title || book.title) : "Sticky note", build: () => t.kind === "sticky" ? ({ book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: [{ title: "", html: `<p>${t.text.replace(/</g, "&lt;")}</p>`, sticky: true, color: t.color }] }) : payloadOf([t.note]) }); }} />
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
  const [text, setText] = useState(t.text); const [color, setColor] = useState(t.color);
  const c = NOTE_COLORS[color] ?? NOTE_COLORS.yellow;
  return (<div className="space-y-3"><textarea value={text} maxLength={400} onChange={(e) => setText(e.target.value)} aria-label="Sticky note text" rows={4} className="w-full rounded-xl p-3 font-bold outline-none" style={{ background: c.bg, color: "#1f2933" }} />
    <div className="flex gap-2">{COLORS.map((k) => <button key={k} type="button" aria-label={k} onClick={() => setColor(k)} className="size-8 rounded-full border-4" style={{ background: NOTE_COLORS[k].bg, borderColor: color === k ? "var(--color-ink)" : NOTE_COLORS[k].edge }} />)}</div>
    <button type="button" onClick={() => onSave(text, color)} className="w-full rounded-2xl min-h-12 font-black text-white" style={{ background: "var(--color-ok)" }}>Save sticky</button></div>);
}

type SR = { start(): void; stop(): void; continuous: boolean; interimResults: boolean; lang: string; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };

function PageEditor({ note, num, paper, dark, selecting, onSelect, onMenu, onSticky, onActive, register }: { note: Note; num: number; paper: Book["paper"]; dark: boolean; selecting: boolean | null; onSelect: () => void; onMenu: () => void; onSticky: (idx: number, color: string, text: string) => void; onActive: () => void; register: (e: { el: HTMLDivElement; save: () => void } | null) => void }) {
  const sb = supabaseBrowser(); const ref = useRef<HTMLDivElement>(null); const [title, setTitle] = useState(note.title); const [state, setState] = useState<"saved" | "saving">("saved");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null); const titleRef = useRef(title); titleRef.current = title;
  const [focus, setFocus] = useState(false); const [live, setLive] = useState(""); const [listening, setListening] = useState(false); const rec = useRef<SR | null>(null); const lp = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doSave = useCallback(async () => { if (timer.current) clearTimeout(timer.current); timer.current = null; if (!ref.current) return; await sb.from("notes").update({ title: titleRef.current.slice(0, 80), html: cleanHtml(ref.current.innerHTML), updated_at: new Date().toISOString() }).eq("id", note.id); setState("saved"); }, [sb, note.id]);
  const save = () => { setState("saving"); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(doSave, 700); };
  useEffect(() => { if (ref.current) { ref.current.innerHTML = cleanHtml(note.html).replace(/<span class="isn"/g, '<span contenteditable="false" class="isn"'); } register({ el: ref.current!, save: doSave }); return () => { rec.current?.stop(); if (timer.current) void doSave(); register(null); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const insertAtPoint = (x: number, y: number) => {
    const d = document as Document & { caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null; caretRangeFromPoint?: (x: number, y: number) => Range | null };
    let r: Range | null = null; if (d.caretRangeFromPoint) r = d.caretRangeFromPoint(x, y); else if (d.caretPositionFromPoint) { const p = d.caretPositionFromPoint(x, y); if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); } }
    if (!r || !ref.current?.contains(r.startContainer)) return; const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(r); ref.current.focus();
    document.execCommand("insertHTML", false, stickyHtml("New sticky", "yellow") + " "); save();
    const all = ref.current.querySelectorAll<HTMLElement>(".isn"); const idx = Array.from(all).findIndex((e) => e.dataset.t === "New sticky"); if (idx >= 0) onSticky(idx, "yellow", "");
  };
  const insertHere = (html: string) => { ref.current?.focus(); const s = window.getSelection(); if (!s || !s.rangeCount || !ref.current?.contains(s.anchorNode)) { const r = document.createRange(); r.selectNodeContents(ref.current!); r.collapse(false); s?.removeAllRanges(); s?.addRange(r); } document.execCommand("insertHTML", false, html); save(); };
  const addSticky = (text: string) => insertHere(stickyHtml(text, "yellow") + " ");
  const pasteSticky = () => {
    if (!ref.current) return; const el = document.createElement("span"); el.className = "isn"; el.setAttribute("contenteditable", "false"); el.dataset.c = "yellow"; el.dataset.t = ""; el.textContent = "\u200b";
    const s = window.getSelection(); if (s && s.rangeCount && ref.current.contains(s.anchorNode)) { const r = s.getRangeAt(0); r.collapse(false); r.insertNode(el); } else ref.current.appendChild(el);
    save(); const all = Array.from(ref.current.querySelectorAll<HTMLElement>(".isn")); onSticky(all.indexOf(el), "yellow", "");
  };
  const onPointerDown = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest(".isn")) return; const x = e.clientX, y = e.clientY; if (lp.current) clearTimeout(lp.current); lp.current = setTimeout(() => insertAtPoint(x, y), 650); };
  const cancelLp = () => { if (lp.current) clearTimeout(lp.current); };
  const onClick = (e: React.MouseEvent) => {
    const t = (e.target as HTMLElement).closest(".isn") as HTMLElement | null; const all = Array.from(ref.current?.querySelectorAll<HTMLElement>(".isn") ?? []);
    if (!t) { all.forEach((x) => x.classList.remove("open")); return; }
    if (t.classList.contains("open")) { onSticky(all.indexOf(t), t.dataset.c ?? "yellow", t.dataset.t ?? ""); return; }
    all.forEach((x) => x.classList.remove("open")); t.classList.add("open");
  };
  const cmd = (c: string, v?: string) => { ref.current?.focus(); document.execCommand(c, false, v); save(); };
  const hl = () => { const t = window.getSelection()?.toString() ?? ""; if (t) cmd("insertHTML", `<mark>${t.replace(/</g, "&lt;")}</mark>`); };
  const toggleMic = () => {
    if (listening) { rec.current?.stop(); return; }
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }; const C = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!C) { setLive("Voice notes are not supported in this browser. Try Chrome or Safari."); return; }
    ref.current?.focus(); const r = new C(); r.continuous = true; r.interimResults = true; r.lang = "en-GB"; rec.current = r;
    r.onresult = (e) => { let interim = ""; for (let i = e.resultIndex; i < e.results.length; i++) { const res = e.results[i]; const txt = res[0].transcript; if (res.isFinal) { const f = formatSpoken(txt); if (f.html) insertHere(f.html); f.stickies.forEach(addSticky); } else interim += txt; } setLive(interim); };
    r.onend = () => { setListening(false); setLive(""); }; r.onerror = (e) => { setLive(e.error === "not-allowed" ? "Allow the microphone to use voice notes." : ""); };
    try { r.start(); setListening(true); setLive("Listening..."); } catch { setListening(false); }
  };
  const tb = "grid size-9 place-items-center rounded-lg border-2 border-line font-black shrink-0";
  return (<section id={`pg-${note.id}`} className={`bk-page ${dark ? "dark" : ""}`} style={selecting ? { outline: "3px solid var(--color-ok)" } : undefined}>
    <div className="bk-head">{selecting !== null && <button type="button" role="checkbox" aria-checked={selecting} aria-label={`Select page ${num}`} onClick={onSelect} className="grid size-7 place-items-center rounded-full border-2 shrink-0" style={selecting ? { background: "var(--color-ok)", borderColor: "var(--color-ok)", color: "#fff" } : { borderColor: "var(--color-line)" }}>{selecting && <Icon name="check" size={14} />}</button>}
      <input className="pg-title" value={title} maxLength={80} placeholder="Page title" aria-label={`Page ${num} title`} onChange={(e) => { setTitle(e.target.value); titleRef.current = e.target.value; save(); }} />
      <span className="text-[11px] font-bold text-muted">{state === "saving" ? "Saving" : ""}</span>
      <button type="button" className="pg-btn" aria-label="Add a sticky note to this page" title="Add sticky note" onClick={pasteSticky} style={{ color: "#B08D00" }}><Icon name="plus" size={18} /></button>
      <button type="button" className="pg-btn" aria-label="Page options" onClick={onMenu}><Icon name="share" size={18} /></button></div>
    {focus && <div className="flex gap-1.5 overflow-x-auto px-3 pb-2" role="toolbar" aria-label="Format">
      <button type="button" className={tb} aria-label={listening ? "Stop voice note" : "Start voice note"} onMouseDown={(e) => e.preventDefault()} onClick={toggleMic} style={listening ? { background: "var(--color-bad)", color: "#fff", borderColor: "var(--color-bad)" } : { color: "var(--color-info)" }}><Icon name="mic" size={16} /></button>
      <button type="button" className={tb} aria-label="Bold" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("bold")}><b>B</b></button>
      <button type="button" className={tb} aria-label="Italic" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("italic")}><i>I</i></button>
      <button type="button" className={tb} aria-label="Underline" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("underline")}><u>U</u></button>
      <button type="button" className={tb} aria-label="Highlight" onMouseDown={(e) => e.preventDefault()} onClick={hl}><span style={{ background: "#FFE66D", color: "#222", padding: "0 4px", borderRadius: 3 }}>H</span></button>
      <button type="button" className={tb} aria-label="Heading" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("formatBlock", "H3")}>H</button>
      <button type="button" className={tb} aria-label="Bullet list" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("insertUnorderedList")}>&bull;</button>
      <button type="button" className="shrink-0 rounded-lg px-3 h-9 font-black text-xs" aria-label="Add a sticky note here" onMouseDown={(e) => e.preventDefault()} onClick={() => addSticky("New sticky")} style={{ background: "#FFF3B0", color: "#3a2b00" }}>+ Sticky</button></div>}
    {live && <div className="bk-live" role="status">{live}</div>}
    <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label={`Page ${num} text`} className="note-body outline-none"
      onInput={save} onFocus={() => { setFocus(true); onActive(); }} onBlur={() => setTimeout(() => setFocus(false), 250)} onClick={onClick}
      style={{ background: dark ? "none" : `${LINES[paper]}`, backgroundAttachment: "local", lineHeight: paper === "lined" ? "30px" : "1.7", color: dark ? "#e8ecf3" : "var(--color-ink)", touchAction: "pan-y" }} />
    <p className="pg-num">PAGE {num}</p>
  </section>);
}
