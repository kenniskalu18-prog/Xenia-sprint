"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildFromText, htmlToText } from "@/lib/textQuiz";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Icon } from "@/components/Icons";
import { MakingBar, tick } from "@/components/MakingBar";
import { NOTE_COLORS, cleanHtml, esc } from "@/lib/notes";
import { SendToFriends } from "@/components/SendToFriends";

type Book = { id: string; title: string; module_code: string | null; paper: "lined" | "plain" | "grid"; color: string };
type Note = { id: string; book_id: string; title: string; html: string; sticky: boolean; color: string; updated_at: string };
const PAPER_BG: Record<string, string> = {
  lined: "repeating-linear-gradient(to bottom, transparent 0 31px, color-mix(in srgb, var(--color-info) 35%, transparent) 31px 32px)",
  grid: "linear-gradient(color-mix(in srgb, var(--color-info) 25%, transparent) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(90deg, color-mix(in srgb, var(--color-info) 25%, transparent) 1px, transparent 1px) 0 0 / 28px 28px",
  plain: "none",
};
const COLORS = Object.keys(NOTE_COLORS);
const btn = "rounded-2xl px-4 min-h-11 font-black text-white inline-flex items-center justify-center gap-2 active:translate-y-[2px] transition-transform";

export function NotesApp({ modules, openNote }: { modules: string[]; openNote?: string }) {
  const sb = supabaseBrowser();
  const [shareBook, setShareBook] = useState(false); const [shareSel, setShareSel] = useState(false); const [books, setBooks] = useState<Book[] | null>(null); const [book, setBook] = useState<Book | null>(null);
  const [notes, setNotes] = useState<Note[]>([]); const [cur, setCur] = useState<Note | null>(null);
  const [filter, setFilter] = useState(""); const [making, setMaking] = useState(false);
  const router = useRouter();
  const [sel, setSel] = useState<Set<string> | null>(null); const [qmsg, setQmsg] = useState(""); const [qbusy, setQbusy] = useState(false); const [prog, setProg] = useState<{ pct: number; label: string } | null>(null);
  const tog = (id: string) => setSel((p) => { const n = new Set(p ?? []); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const moveSel = async (to: string) => { if (!book || !sel?.size || !to) return; await sb.from("notes").update({ book_id: to }).in("id", [...sel]); setSel(null); loadNotes(book); };
  const quizSel = async () => {
    if (!book || !sel?.size) return; setQmsg("");
    const t = notes.filter((n) => sel.has(n.id)).map((n) => `${htmlToText(cleanHtml(n.html || ""))}`).join("\n\n");
    if (t.trim().length < 200) { setQmsg("Those notes are too short. Pick more or write a little more."); return; }
    setProg({ pct: 15, label: `Reading ${sel.size} note${sel.size === 1 ? "" : "s"}` }); await tick();
    setProg({ pct: 45, label: "Picking the best sentences" }); await tick();
    const { qs, cards } = buildFromText(t);
    if (!qs.length && !cards.length) { setProg(null); setQmsg("Could not find full sentences to build from."); return; }
    setProg({ pct: 75, label: `Writing ${qs.length} questions` }); await tick();
    setQbusy(true);
    const { data, error } = await sb.rpc("text_set_save", { p_title: `${book.title} quiz`.slice(0, 80), p_module: (book.module_code ?? "").slice(0, 12), p_body: t.slice(0, 400000), p_qs: qs, p_cards: cards });
    setQbusy(false);
    if (error || !data) { setQmsg("Could not make the quiz. Try again."); return; }
    router.push(`/blitz/mine/${data as string}`);
  };
  const loadBooks = useCallback(async () => { const { data } = await sb.from("note_books").select("id,title,module_code,paper,color").order("created_at", { ascending: false }); setBooks((data ?? []) as Book[]); return (data ?? []) as Book[]; }, [sb]);
  const loadNotes = useCallback(async (b: Book) => { const { data } = await sb.from("notes").select("id,book_id,title,html,sticky,color,updated_at").eq("book_id", b.id).order("updated_at", { ascending: false }); setNotes((data ?? []) as Note[]); }, [sb]);
  useEffect(() => { loadBooks().then(async (bs) => { if (openNote) { const { data } = await sb.from("notes").select("id,book_id,title,html,sticky,color,updated_at").eq("id", openNote).maybeSingle(); const n = data as Note | null; const b = n && bs.find((x) => x.id === n.book_id); if (n && b) { setBook(b); setCur(n); loadNotes(b); } } }); }, [loadBooks, loadNotes, openNote, sb]);
  const open = (b: Book) => { setBook(b); setCur(null); loadNotes(b); };
  const addNote = async (sticky: boolean) => { if (!book) return; const { data: u } = await sb.auth.getUser(); const { data } = await sb.from("notes").insert({ user_id: u.user!.id, book_id: book.id, sticky, color: sticky ? COLORS[Math.floor(Math.random() * COLORS.length)] : "yellow", title: "" }).select("id,book_id,title,html,sticky,color,updated_at").single(); if (data) { setNotes((n) => [data as Note, ...n]); setCur(data as Note); } };
  const delBook = async (b: Book) => { if (!confirm(`Delete "${b.title}" and all its notes?`)) return; await sb.from("note_books").delete().eq("id", b.id); setBook(null); loadBooks(); };

  if (cur && book) return <Editor key={cur.id} note={cur} book={book} onBack={() => { setCur(null); loadNotes(book); }} />;
  if (book) return (<div className="max-w-xl mx-auto space-y-4">
    {shareSel && sel && <SendToFriends kind="book" title={`${book.title} (${sel.size} page${sel.size === 1 ? "" : "s"})`} onClose={() => setShareSel(false)} build={() => ({ book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: notes.filter((n) => sel.has(n.id)).slice(0, 200).map((n) => ({ title: n.title, html: n.html, sticky: n.sticky, color: n.color })) })} />}
    {shareBook && <SendToFriends kind="book" title={book.title} onClose={() => setShareBook(false)} build={async () => { const { data } = await sb.from("notes").select("title,html,sticky,color").eq("book_id", book.id).order("updated_at"); return { book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: (data ?? []).slice(0, 200) }; }} />}
    <div className="flex items-center gap-3"><button type="button" aria-label="Back to notebooks" onClick={() => { setBook(null); loadBooks(); }} className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></button>
      <div className="min-w-0 flex-1"><h1 className="text-2xl truncate">{book.title}</h1><p className="text-xs font-bold text-muted">{book.module_code ?? "General"} · {book.paper} paper</p></div>
      <button type="button" aria-label="Share notebook" title="Share notebook" onClick={() => setShareBook(true)} className="grid size-10 place-items-center rounded-xl border-2 border-line text-info"><Icon name="share" size={20} /></button>
      <button type="button" aria-label="Delete notebook" onClick={() => delBook(book)} className="text-sm font-black text-bad">Delete</button></div>
    <div className="grid grid-cols-3 gap-2"><button type="button" onClick={() => addNote(false)} className={btn} style={{ background: "var(--color-info)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}><Icon name="plus" size={18} />Page</button>
      <button type="button" onClick={() => addNote(true)} className={btn} style={{ background: "#E6B800", color: "#3a2b00", boxShadow: "0 4px 0 #b08d00" }}><Icon name="plus" size={18} />Sticky</button>
      <button type="button" onClick={() => setSel(sel ? null : new Set())} className={btn} style={{ background: sel ? "var(--color-ink)" : "var(--color-ok)", boxShadow: "0 4px 0 rgba(0,0,0,.25)" }}><Icon name="bulb" size={18} />{sel ? "Cancel" : "Quiz"}</button></div>
    {sel && <div className="rounded-2xl border-2 border-line p-3 flex items-center gap-3"><span className="flex-1 text-sm font-bold text-muted">{sel.size ? `${sel.size} selected` : "Tap the pages and sticky notes to quiz on or send"}</span>
      <button type="button" onClick={() => setSel(new Set(notes.map((n) => n.id)))} className="text-sm font-black text-info">Select all</button>
      {!!sel.size && (books ?? []).length > 1 && <select aria-label="Move to another notebook" value="" onChange={(e) => moveSel(e.target.value)} className="input !min-h-10 !py-1 !w-auto max-w-[9rem] text-sm"><option value="">Move to</option>{(books ?? []).filter((b) => b.id !== book?.id).map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}</select>}
      <button type="button" aria-label="Send the selected pages to a friend" title="Send to a friend" disabled={!sel.size} onClick={() => setShareSel(true)} className="grid size-10 place-items-center rounded-xl border-2 border-line text-info disabled:opacity-40"><Icon name="share" size={20} /></button>
      <button type="button" disabled={!sel.size || qbusy} onClick={quizSel} className="rounded-xl px-4 min-h-10 font-black text-white disabled:opacity-40" style={{ background: "var(--color-ok)" }}>{qbusy ? "Making" : "Make quiz"}</button></div>}
    {qmsg && <p className="text-sm font-black text-bad" role="alert">{qmsg}</p>}
    {prog && <MakingBar pct={prog.pct} label={prog.label} />}
    <ul className="grid grid-cols-2 gap-3">{notes.filter((n) => !n.sticky).map((n) => { const text = (n.html || "").replace(/<[^>]+>/g, " ").trim(); return (
      <li key={n.id}><button type="button" onClick={() => (sel ? tog(n.id) : setCur(n))} className="relative w-full text-left rounded-2xl p-3 min-h-[120px] border-2 border-b-4 overflow-hidden" style={{ background: "var(--color-paper)", borderColor: sel?.has(n.id) ? "var(--color-ok)" : "var(--color-line)" }}>{sel && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full border-2" style={sel.has(n.id) ? { background: "var(--color-ok)", borderColor: "var(--color-ok)", color: "#fff" } : { borderColor: "var(--color-line)" }}>{sel.has(n.id) && <Icon name="check" size={14} />}</span>}
        <span className="block font-black truncate">{n.title || "Untitled page"}</span><span className="mt-1 block text-sm font-semibold line-clamp-4 opacity-80">{text || "Empty"}</span></button></li>); })}</ul>
    {notes.some((n) => n.sticky) && <section aria-label="Sticky notes" className="sticky-wall"><h2 className="text-sm font-black uppercase tracking-widest text-muted mb-3">Sticky notes</h2>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6">{notes.filter((n) => n.sticky).map((n, k) => { const c = NOTE_COLORS[n.color] ?? NOTE_COLORS.yellow; const text = (n.html || "").replace(/<[^>]+>/g, " ").trim(); const tilt = [-2.2, 1.6, -1, 2.4, -1.8, 1.2][k % 6]; return (
        <li key={n.id} style={{ transform: `rotate(${tilt}deg)` }}><button type="button" onClick={() => (sel ? tog(n.id) : setCur(n))} className="sticky-note w-full text-left" style={{ background: c.bg, color: "#1f2933", ["--fold" as string]: c.edge, outline: sel?.has(n.id) ? "3px solid var(--color-ok)" : undefined }}>
          <span className="sticky-tape" aria-hidden />
          <span className="block font-black truncate">{n.title || "Sticky note"}</span><span className="mt-1 block text-sm font-semibold line-clamp-5 opacity-85" style={{ fontFamily: "var(--font-hand, inherit)" }}>{text || "Empty"}</span></button></li>); })}</ul></section>}
    {!notes.length && <p className="text-center font-semibold text-muted py-6">Nothing here yet. Add a page or a sticky note.</p>}
  </div>);
  const shown = (books ?? []).filter((b) => !filter || b.module_code === filter);
  return (<div className="max-w-xl mx-auto space-y-4">
    <div className="flex items-center gap-3"><Link href="/planner" aria-label="Back to planner" className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></Link><h1 className="text-2xl flex-1">Notes</h1>
      <button type="button" onClick={() => setMaking(true)} aria-label="New notebook" className="grid size-11 place-items-center rounded-2xl text-white" style={{ background: "var(--color-info)", boxShadow: "0 3px 0 color-mix(in srgb, var(--color-info) 70%, black)" }}><Icon name="plus" size={22} /></button></div>
    {modules.length > 0 && <div className="flex gap-2 overflow-x-auto -mx-1 px-1 pb-1">{["", ...modules].map((m) => <button key={m || "all"} type="button" onClick={() => setFilter(m)} className="shrink-0 rounded-full border-2 px-3 py-1 text-sm font-black" style={{ borderColor: filter === m ? "var(--color-info)" : "var(--color-line)", color: filter === m ? "var(--color-info)" : "var(--color-muted)" }}>{m || "All"}</button>)}</div>}
    {books === null ? <p className="text-center font-bold text-muted py-8">Loading...</p> : !shown.length ? <div className="text-center space-y-3 py-10"><p className="font-semibold text-muted">No notebooks yet. Make one for each module, like ANA 201 or ANA 203.</p><button type="button" onClick={() => setMaking(true)} className={btn + " mx-auto"} style={{ background: "var(--color-info)" }}>New notebook</button></div>
      : <ul className="grid grid-cols-2 gap-4">{shown.map((b) => { const c = NOTE_COLORS[b.color] ?? NOTE_COLORS.blue; return (<li key={b.id}><button type="button" onClick={() => open(b)} className="nb-cover w-full text-left" style={{ ["--nb" as string]: c.edge, ["--nb2" as string]: c.bg }}>
        <span className="nb-spine" aria-hidden />
        <span className="nb-body"><span className="nb-badge">{b.module_code ?? "General"}</span><span className="nb-title">{b.title}</span>
          <span className="nb-label"><Icon name="notes" size={14} />{b.paper} paper</span></span></button></li>); })}</ul>}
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

function Editor({ note, book, onBack }: { note: Note; book: Book; onBack: () => void }) {
  const [shareOpen, setShareOpen] = useState(false);
  const sb = supabaseBrowser(); const ref = useRef<HTMLDivElement>(null);
  const [title, setTitle] = useState(note.title); const [color, setColor] = useState(note.color); const [paper, setPaper] = useState(book.paper); const [state, setState] = useState<"saved" | "saving">("saved");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { if (ref.current) ref.current.innerHTML = cleanHtml(note.html); }, [note.html]);
  const save = useCallback((t: string, c: string) => { setState("saving"); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(async () => { await sb.from("notes").update({ title: t.slice(0, 80), html: cleanHtml(ref.current?.innerHTML ?? ""), color: c, updated_at: new Date().toISOString() }).eq("id", note.id); setState("saved"); }, 600); }, [sb, note.id]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); void sb.from("notes").update({ title: title.slice(0, 80), html: cleanHtml(ref.current?.innerHTML ?? ""), color, updated_at: new Date().toISOString() }).eq("id", note.id); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const router = useRouter(); const [qmsg, setQmsg] = useState(""); const [qbusy, setQbusy] = useState(false);
  const quizMe = async () => {
    setQmsg(""); const t = htmlToText(cleanHtml(ref.current?.innerHTML ?? ""));
    if (t.trim().length < 200) { setQmsg("Write a little more first. About a few sentences is enough."); return; }
    const { qs, cards } = buildFromText(t);
    if (!qs.length && !cards.length) { setQmsg("Could not find full sentences to build from."); return; }
    setQbusy(true);
    const { data, error } = await sb.rpc("text_set_save", { p_title: (title.trim() || book.title).slice(0, 80), p_module: (book.module_code ?? "").slice(0, 12), p_body: t.slice(0, 400000), p_qs: qs, p_cards: cards });
    setQbusy(false);
    if (error || !data) { setQmsg("Could not make the quiz. Try again."); return; }
    router.push(`/blitz/mine/${data as string}`);
  };
  const cmd = (c: string, v?: string) => { ref.current?.focus(); document.execCommand(c, false, v); save(title, color); };
  const hl = () => { const t = window.getSelection()?.toString() ?? ""; if (!t) return; cmd("insertHTML", `<mark>${esc(t)}</mark>`); };
  const del = async () => { if (!confirm("Delete this note?")) return; if (timer.current) clearTimeout(timer.current); await sb.from("notes").delete().eq("id", note.id); onBack(); };
  const c = NOTE_COLORS[color] ?? NOTE_COLORS.yellow; const tb = "grid size-10 place-items-center rounded-xl border-2 border-line font-black";
  return (<div className="max-w-xl mx-auto space-y-3">
    <div className="flex items-center gap-3"><button type="button" aria-label="Back" onClick={onBack} className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></button>
      <input value={title} onChange={(e) => { setTitle(e.target.value); save(e.target.value, color); }} placeholder={note.sticky ? "Sticky note" : "Title"} maxLength={80} aria-label="Note title" className="flex-1 min-w-0 bg-transparent text-xl font-black outline-none" />
      <span className="text-xs font-bold text-muted">{state === "saving" ? "Saving..." : "Saved"}</span>
      <button type="button" aria-label="Share this page" title="Share this page" onClick={() => setShareOpen(true)} className="grid size-10 place-items-center rounded-xl border-2 border-line text-info"><Icon name="share" size={20} /></button>
      {shareOpen && <SendToFriends kind="note" title={title.trim() || book.title} onClose={() => setShareOpen(false)} build={() => ({ book: { title: book.title, module_code: book.module_code, paper: book.paper, color: book.color }, notes: [{ title, html: ref.current?.innerHTML ?? note.html, sticky: note.sticky, color }] })} />}</div>
    <div className="flex gap-2 overflow-x-auto pb-1" role="toolbar" aria-label="Format">
      <button type="button" className={tb} aria-label="Bold" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("bold")}><b>B</b></button>
      <button type="button" className={tb} aria-label="Italic" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("italic")}><i>I</i></button>
      <button type="button" className={tb} aria-label="Underline" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("underline")}><u>U</u></button>
      <button type="button" className={tb} aria-label="Highlight" onMouseDown={(e) => e.preventDefault()} onClick={hl}><span style={{ background: "#FFE66D", color: "#222", padding: "0 5px", borderRadius: 4 }}>H</span></button>
      <button type="button" className={tb} aria-label="Heading" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("formatBlock", "H3")}>H3</button>
      <button type="button" className={tb} aria-label="Bullet list" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("insertUnorderedList")}>•</button>
      <button type="button" className={tb} aria-label="Numbered list" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("insertOrderedList")}>1.</button>
      <button type="button" className={tb} aria-label="Remove formatting" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd("removeFormat")}>T</button></div>
    <button type="button" disabled={qbusy} onClick={quizMe} className="w-full rounded-2xl border-2 border-info bg-info-soft text-info-dark font-black min-h-11 inline-flex items-center justify-center gap-2"><Icon name="bolt" size={20} />{qbusy ? "Making your quiz…" : "Quiz me on this note"}</button>
    {qmsg && <p className="text-sm font-black text-bad-dark" role="alert">{qmsg}</p>}
    {note.sticky ? <div className="flex gap-2">{COLORS.map((k) => <button key={k} type="button" aria-label={k} onClick={() => { setColor(k); save(title, k); }} className="size-8 rounded-full border-4" style={{ background: NOTE_COLORS[k].bg, borderColor: color === k ? "var(--color-ink)" : NOTE_COLORS[k].edge }} />)}</div>
      : <div className="flex gap-2">{(["lined", "plain", "grid"] as const).map((p) => <button key={p} type="button" onClick={async () => { setPaper(p); await sb.from("note_books").update({ paper: p }).eq("id", book.id); book.paper = p; }} className="rounded-full border-2 px-3 py-1 text-xs font-black uppercase" style={{ borderColor: paper === p ? "var(--color-info)" : "var(--color-line)", color: paper === p ? "var(--color-info)" : "var(--color-muted)" }}>{p}</button>)}</div>}
    <div ref={ref} contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label="Note text" onInput={() => save(title, color)} className="note-body rounded-2xl border-2 px-4 pb-8 pt-0 min-h-[60vh] outline-none"
      style={note.sticky ? { background: c.bg, borderColor: c.edge, color: "#1f2933" } : { background: `${PAPER_BG[paper]}, var(--color-paper)`, borderColor: "var(--color-line)", lineHeight: paper === "lined" ? "32px" : "1.7", backgroundAttachment: "local", color: "var(--color-ink)" }} />
    <button type="button" onClick={del} className="w-full min-h-11 font-black text-bad">Delete note</button>
  </div>);
}
