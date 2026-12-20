"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { buildFromText, htmlToText } from "@/lib/textQuiz";
import { Icon } from "@/components/Icons";

type Set = { id: string; title: string; module_code: string | null; nq: number; nc: number };
type Note = { id: string; title: string };
type Mod = { code: string; title: string };

/** Make a Blitz and flashcards from pasted text or one of your notes. */
export function MyTexts({ sets, notes, mods }: { sets: Set[]; notes: Note[]; mods: Mod[] }) {
  const router = useRouter(); const sb = supabaseBrowser();
  const [title, setTitle] = useState(""), [mod, setMod] = useState(""), [text, setText] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const [help, setHelp] = useState(false), [sendAll, setSendAll] = useState(false);
  const fromNote = async (id: string) => { const { data } = await sb.from("notes").select("title,html").eq("id", id).maybeSingle(); if (!data) return; setText(htmlToText(data.html as string)); if (!title) setTitle((data.title as string) || "My note"); };
  const make = async () => {
    setMsg("");
    const t = text.trim(); if (t.length < 200) { setMsg("Paste at least a few sentences (about 200 characters)."); return; }
    const { qs, cards } = buildFromText(t);
    if (qs.length === 0 && cards.length === 0) { setMsg("Could not find sentences to build from. Paste full sentences, not just headings."); return; }
    setBusy(true);
    const { data: newId, error } = await sb.rpc("text_set_save", { p_title: title.trim() || "My text", p_module: mod, p_body: t.slice(0, 400000), p_qs: qs, p_cards: cards });
    setBusy(false);
    if (error) { setMsg(error.message.includes("too many") ? "You have reached 200 sets. Delete one first." : "Could not save. Try again."); return; }
    if (sendAll && newId) await sb.rpc("question_submit", { p_set: newId as string, p_ids: null });
    setText(""); setTitle(""); router.refresh();
  };
  const del = async (id: string) => { await sb.rpc("text_set_delete", { p_id: id }); router.refresh(); };
  const codes = [...new Set(sets.map((s) => s.module_code).filter(Boolean))] as string[];
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center gap-3"><Link href="/blitz" aria-label="Back" className="text-ink"><Icon name="back" size={26} /></Link><h1 className="text-2xl">My texts and notes</h1></div>
    <p className="font-semibold text-muted">Paste text from a book, slides or past questions, or pick one of your notes. You get a Blitz and flashcards from it. No need to upload big files.</p>
    <section className="rounded-3xl border-2 border-line p-4 space-y-3" aria-label="Add text">
      <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Name this set" aria-label="Name" className="input w-full" />
      <select value={mod} onChange={(e) => setMod(e.target.value)} aria-label="Module" className="input w-full"><option value="">No module</option>{mods.map((m) => <option key={m.code} value={m.code}>{m.code} {m.title}</option>)}</select>
      {notes.length > 0 && <select value="" onChange={(e) => e.target.value && fromNote(e.target.value)} aria-label="Use one of my notes" className="input w-full"><option value="">Use one of my notes</option>{notes.map((n) => <option key={n.id} value={n.id}>{n.title || "Untitled note"}</option>)}</select>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={9} placeholder="Paste your text here. As long as you like." aria-label="Text" className="input w-full" style={{ minHeight: 180 }} />
      <div className="flex items-center justify-between text-xs font-bold text-muted"><span>{text.length.toLocaleString()} characters</span><button type="button" onClick={() => setHelp(!help)} className="font-black text-info">Handwritten notes?</button></div>
      {help && <p className="rounded-2xl bg-snow p-3 text-sm font-semibold">Take a clear photo of the page and upload it to any AI assistant. Ask it to turn the handwriting into plain text, then copy that text and paste it here.</p>}
      <label className="flex items-start gap-3 text-sm font-bold"><input type="checkbox" checked={sendAll} onChange={(e) => setSendAll(e.target.checked)} className="size-5 mt-0.5 shrink-0" />Send all these questions to the admins for review. The ones they pick are added to the app question bank.</label>
      {msg && <p className="text-sm font-black text-bad-dark" role="alert">{msg}</p>}
      <button type="button" disabled={busy} onClick={make} className="btn btn-theme w-full !min-h-14 !text-base">{busy ? "Making…" : "MAKE QUESTIONS AND CARDS"}</button>
      <p className="text-xs font-bold text-muted">Questions are made automatically from your sentences, so check them against your source. They are kept in your own bank for the module you pick.</p>
    </section>
    {codes.length > 0 && <section aria-label="Practise by module"><h2 className="text-lg mb-2">Practise everything I made</h2><div className="flex flex-wrap gap-2">
      <Link href="/blitz/mine/all" className="px-4 py-2 rounded-full border-2 border-line font-black text-sm">All modules</Link>
      {codes.map((c) => <Link key={c} href={`/blitz/mine/all?m=${encodeURIComponent(c)}`} className="px-4 py-2 rounded-full border-2 border-line font-black text-sm">{c}</Link>)}</div></section>}
    <section aria-label="My sets"><h2 className="text-lg mb-1">My sets</h2>
      {sets.length === 0 ? <p className="text-sm font-bold text-muted">Nothing yet. Paste some text above.</p>
        : <ul className="divide-y divide-line">{sets.map((s) => <li key={s.id} className="flex items-center gap-3 py-3">
          <Link href={`/blitz/mine/${s.id}`} className="min-w-0 flex-1"><span className="block font-black truncate">{s.title}</span><span className="block text-xs font-bold text-muted">{s.nq} questions · {s.nc} cards{s.module_code ? ` · ${s.module_code}` : ""}</span></Link>
          <button type="button" aria-label={`Delete ${s.title}`} onClick={() => del(s.id)} className="text-sm font-black text-bad-dark px-2">Delete</button></li>)}</ul>}</section>
  </div>);
}
