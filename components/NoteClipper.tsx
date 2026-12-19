"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { esc } from "@/lib/notes";

type Book = { id: string; title: string; module_code: string | null };
type Nt = { id: string; title: string; book_id: string; sticky: boolean };

/** Select text in a lesson and press "Add to notes": pick a notebook and page and it is added at the end, with where it came from. */
export function NoteClipper({ source }: { source: string }) {
  const [text, setText] = useState(""); const [pos, setPos] = useState<{ x: number; y: number } | null>(null); const [open, setOpen] = useState(false);
  const [books, setBooks] = useState<Book[]>([]); const [notes, setNotes] = useState<Nt[]>([]); const [book, setBook] = useState<string>(""); const [msg, setMsg] = useState(""); const [done, setDone] = useState("");
  useEffect(() => {
    const on = () => {
      const sel = window.getSelection(); const t = sel?.toString().trim() ?? "";
      if (!t || t.length < 3 || !sel?.rangeCount) { if (!open) { setText(""); setPos(null); } return; }
      const node = sel.anchorNode?.parentElement; if (!node?.closest("[data-clip]")) { if (!open) { setText(""); setPos(null); } return; }
      const r = sel.getRangeAt(0).getBoundingClientRect(); setText(t.slice(0, 4000)); setPos({ x: Math.min(window.innerWidth - 150, Math.max(8, r.left + r.width / 2 - 70)), y: Math.max(70, r.top - 52) });
    };
    document.addEventListener("selectionchange", on); return () => document.removeEventListener("selectionchange", on);
  }, [open]);
  const start = async () => { setOpen(true); setMsg(""); setDone(""); const sb = supabaseBrowser(); const [{ data: b }, { data: n }] = await Promise.all([sb.from("note_books").select("id,title,module_code").order("created_at", { ascending: false }), sb.from("notes").select("id,title,book_id,sticky").order("updated_at", { ascending: false })]); setBooks((b ?? []) as Book[]); setNotes((n ?? []) as Nt[]); if (b?.length) setBook((b[0] as Book).id); };
  const html = (t: string) => `<blockquote>${esc(t).replace(/\n+/g, "<br>")}<small>From ${esc(source)}</small></blockquote><p><br></p>`;
  const clipTo = async (id: string) => { const { data } = await supabaseBrowser().rpc("note_clip", { p_note: id, p_html: html(text) }); if ((data as { ok?: boolean } | null)?.ok) { setDone(id); setTimeout(() => { setOpen(false); setText(""); setPos(null); window.getSelection()?.removeAllRanges(); }, 900); } else setMsg("Could not add it."); };
  const newPage = async () => { const sb = supabaseBrowser(); const { data: u } = await sb.auth.getUser(); const { data } = await sb.from("notes").insert({ user_id: u.user!.id, book_id: book, title: source.slice(0, 80), html: "" }).select("id").single(); if (data) clipTo((data as { id: string }).id); };
  const newBook = async () => { const sb = supabaseBrowser(); const { data: u } = await sb.auth.getUser(); const { data: b } = await sb.from("note_books").insert({ user_id: u.user!.id, title: "My notes" }).select("id,title,module_code").single(); if (b) { setBooks([b as Book]); setBook((b as Book).id); const { data: n } = await sb.from("notes").insert({ user_id: u.user!.id, book_id: (b as Book).id, title: source.slice(0, 80), html: "" }).select("id").single(); if (n) clipTo((n as { id: string }).id); } };
  return (<>
    {pos && text && !open && createPortal(<button type="button" onMouseDown={(e) => e.preventDefault()} onClick={start} className="fixed z-[90] rounded-full px-4 min-h-10 font-black text-white shadow-lg" style={{ left: pos.x, top: pos.y, background: "var(--color-info)" }}>Add to notes</button>, document.body)}
    {open && createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Add to notes" onClick={() => setOpen(false)}><div className="confirm-sheet" style={{ justifyItems: "stretch", textAlign: "left", maxHeight: "85vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
      <h2 className="text-xl text-center">Add to notes</h2>
      <blockquote className="rounded-xl p-3 text-sm font-semibold line-clamp-3" style={{ background: "var(--color-snow)" }}>{text}</blockquote>
      {!books.length ? <button type="button" onClick={newBook} className="w-full rounded-2xl min-h-12 font-black text-white" style={{ background: "var(--color-info)" }}>Make a notebook and add it</button> : <>
        <select value={book} onChange={(e) => setBook(e.target.value)} className="input w-full" aria-label="Notebook">{books.map((b) => <option key={b.id} value={b.id}>{b.title}{b.module_code ? ` (${b.module_code})` : ""}</option>)}</select>
        <ul className="grid gap-2">{notes.filter((n) => n.book_id === book).map((n) => <li key={n.id}><button type="button" onClick={() => clipTo(n.id)} className="w-full flex items-center justify-between rounded-2xl border-2 border-line px-4 min-h-12 font-black" style={{ background: "var(--color-paper)", color: "var(--color-ink)" }}><span className="truncate">{n.title || (n.sticky ? "Sticky note" : "Untitled page")}</span>{done === n.id && <span className="text-ok">Added</span>}</button></li>)}</ul>
        <button type="button" onClick={newPage} className="w-full rounded-2xl min-h-12 font-black text-white" style={{ background: "var(--color-ok)" }}>Add to a new page</button></>}
      {msg && <p role="alert" className="text-center font-bold text-bad">{msg}</p>}
      <Link href="/planner/notes" className="text-center font-black text-info min-h-10 grid place-items-center">Open my notes</Link>
      <button type="button" onClick={() => setOpen(false)} className="w-full min-h-11 font-black text-muted">Cancel</button></div></div>, document.body)}
  </>);
}
