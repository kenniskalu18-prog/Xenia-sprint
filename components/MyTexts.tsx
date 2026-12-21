"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { buildFromText, htmlToText } from "@/lib/textQuiz";
import { CountPicker } from "@/components/CountPicker";
import { Icon } from "@/components/Icons";
import { MakingBar, tick } from "@/components/MakingBar";
import { pdfjs } from "@/lib/pdf";

type Set = { id: string; title: string; module_code: string | null; nq: number; nc: number };
type Note = { id: string; title: string };
type Mod = { code: string; title: string };

/** Make a Blitz and flashcards from pasted text or one of your notes. */
export function MyTexts({ sets, notes, mods }: { sets: Set[]; notes: Note[]; mods: Mod[] }) {
  const router = useRouter(); const sb = supabaseBrowser();
  const [title, setTitle] = useState(""), [mod, setMod] = useState(""), [text, setText] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const [prog, setProg] = useState<{ pct: number; label: string } | null>(null), [sendAll, setSendAll] = useState(false), [more, setMore] = useState(false), [pickNotes, setPickNotes] = useState(false), [chosen, setChosen] = useState<string[]>([]), [read, setRead] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const addText = (t: string, name?: string) => { setText((p) => (p ? p + "\n\n" : "") + t); if (!title && name) setTitle(name.replace(/\.[a-z0-9]+$/i, "").slice(0, 80)); };
  const useNotes = async () => {
    if (!chosen.length) return;
    const { data } = await sb.from("notes").select("title,html").in("id", chosen);
    const t = (data ?? []).map((d) => htmlToText(d.html as string)).filter(Boolean).join("\n\n");
    addText(t, chosen.length === 1 ? ((data?.[0]?.title as string) || "My note") : "My notes"); setPickNotes(false); setChosen([]);
  };
  const [kept, setKept] = useState(0);
  const readFile = async (f: File) => {
    setMsg(""); setRead(`Reading ${f.name}`);
    try {
      const n = f.name.toLowerCase();
      if (f.type.startsWith("text/") || /\.(txt|md|csv|tsv)$/.test(n)) addText(await f.text(), f.name);
      else if (f.type === "application/pdf" || n.endsWith(".pdf")) {
        const m = await pdfjs(); const doc = await m.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise; let out = "";
        for (let i = 1; i <= Math.min(doc.numPages, 80); i++) { const c = await (await doc.getPage(i)).getTextContent(); out += c.items.map((x: { str?: string }) => x.str ?? "").join(" ") + "\n"; setRead(`Reading page ${i} of ${Math.min(doc.numPages, 80)}`); }
        addText(out, f.name);
      } else if (/\.(docx|xlsx)$/.test(n)) {
        const Z = (await import("jszip")).default; const zip = await Z.loadAsync(await f.arrayBuffer());
        const strip = (x: string) => x.replace(/<\/w:p>|<\/row>/g, "\n").replace(/<\/c>|<w:tab\/>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
        if (n.endsWith(".docx")) addText(strip(await zip.file("word/document.xml")!.async("string")), f.name);
        else {
          const shared = zip.file("xl/sharedStrings.xml") ? (await zip.file("xl/sharedStrings.xml")!.async("string")).split(/<\/si>/).map((x) => strip(x)) : [];
          let out = ""; for (const name of Object.keys(zip.files).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()) {
            const xml = await zip.file(name)!.async("string");
            for (const row of xml.split(/<\/row>/)) { const cells = [...row.matchAll(/<c ([^>]*?)(?:\/>|>(.*?)<\/c>)/g)].map((m) => { const v = /<v>(.*?)<\/v>/.exec(m[2] ?? "")?.[1] ?? ""; return /t="s"/.test(m[1]) ? (shared[Number(v)] ?? "") : strip(/<is>(.*?)<\/is>/.exec(m[2] ?? "")?.[1] ?? v); }).filter(Boolean); if (cells.length) out += cells.join(". ") + "\n"; }
          }
          addText(out, f.name);
        }
      } else if (f.type.startsWith("image/")) {
        const T = await import("tesseract.js"); const w = await T.createWorker("eng", 1, { logger: (x: { status: string; progress: number }) => { if (x.status === "recognizing text") setRead(`Reading the picture ${Math.round(x.progress * 100)}%`); } });
        const r = await w.recognize(f); await w.terminate(); addText(r.data.text, f.name);
      } else setMsg("That file type is not supported yet. Use a PDF, Word, Excel, text file, CSV or a picture.");
    } catch { setMsg("Could not read that file. Try another or paste the text."); }
    setRead("");
  };
  const [want, setWant] = useState(30);
  const make = async () => {
    setMsg("");
    const t = text.trim(); if (t.length < 200) { setMsg("Add at least a few sentences (about 200 characters)."); return; }
    setProg({ pct: 10, label: "Reading your text" }); await tick();
    setProg({ pct: 35, label: "Picking the best sentences" }); await tick();
    const { qs, cards } = buildFromText(t, want);
    if (qs.length === 0 && cards.length === 0) { setProg(null); setMsg("Could not find full sentences to build from. Headings alone will not work."); return; }
    setProg({ pct: 65, label: `Writing ${qs.length} questions and ${cards.length} cards` }); await tick();
    setBusy(true);
    const { data: newId, error } = await sb.rpc("text_set_save", { p_title: title.trim() || "My text", p_module: mod, p_body: t.slice(0, 400000), p_qs: qs, p_cards: cards });
    setBusy(false);
    if (error) { setProg(null); setMsg(error.message.includes("too many") ? "You have reached 200 sets. Delete one first." : "Could not save. Try again."); return; }
    if (sendAll && newId) { setProg({ pct: 85, label: "Sending for review" }); await sb.rpc("question_submit", { p_set: newId as string, p_ids: null }); }
    setProg({ pct: 100, label: "Done" }); await tick(500); setProg(null);
    setText(""); setTitle(""); setMore(false); router.refresh();
  };
  const del = async (id: string) => { await sb.rpc("text_set_delete", { p_id: id }); router.refresh(); };
  const codes = [...new Set(sets.map((s) => s.module_code).filter(Boolean))] as string[];
  const long = text.length > 1500 && !more;
  const row = "flex items-center gap-3 rounded-2xl border-2 border-line px-4 min-h-14";
  return (<div className="max-w-xl mx-auto space-y-5 pb-4">
    <div className="flex items-center gap-3"><Link href="/blitz" aria-label="Back" className="grid size-10 place-items-center rounded-xl border-2 border-line text-muted"><Icon name="back" size={20} /></Link><h1 className="text-2xl">Quiz from my text</h1></div>
    <section className="space-y-3" aria-label="Details">
      <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Name this set" aria-label="Name" className="input w-full" />
      <label className={row}><Icon name="book" size={22} /><span className="font-black">Module</span><select value={mod} onChange={(e) => setMod(e.target.value)} aria-label="Module" className="ml-auto min-w-0 max-w-[55%] bg-transparent text-right font-bold text-muted outline-none"><option value="">None</option>{mods.map((m) => <option key={m.code} value={m.code}>{m.code}</option>)}</select></label>
    </section>
    <section aria-label="Add text" className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {notes.length > 0 && <button type="button" onClick={() => setPickNotes(true)} className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-b-4 border-line py-4 font-black"><span style={{ color: "var(--color-info)" }}><Icon name="notes" size={26} /></span>My notes</button>}
        <button type="button" onClick={() => fileRef.current?.click()} className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-b-4 border-line py-4 font-black"><span style={{ color: "var(--color-ok)" }}><Icon name="plus" size={26} /></span>PDF, Word, Excel or picture</button>
      </div>
      <input ref={fileRef} type="file" hidden accept=".pdf,.docx,.xlsx,.txt,.md,.csv,.tsv,image/*,text/*" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { void readFile(f); void keepFile(f).then(() => setKept((k) => k + 1)); } }} />
      <RecentFiles key={kept} onUse={(f) => void readFile(f)} />
      {read && <p className="text-sm font-bold text-muted" role="status">{read}</p>}
      {long ? <div className="rounded-2xl border-2 border-line p-4"><p className="whitespace-pre-line text-sm font-semibold text-ink">{text.slice(0, 700).trim()}…</p>
        <div className="mt-3 flex items-center gap-4 text-sm font-black"><span className="text-muted">{text.length.toLocaleString()} characters</span><button type="button" onClick={() => setMore(true)} className="text-info">Show more</button><button type="button" onClick={() => setText("")} className="ml-auto text-bad">Clear</button></div></div>
      : <><textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} placeholder="Or paste text here" aria-label="Text" className="input w-full" style={{ minHeight: 160 }} />
        <div className="flex items-center justify-between text-xs font-bold text-muted"><span>{text.length.toLocaleString()} characters</span>{text.length > 1500 && <button type="button" onClick={() => setMore(false)} className="font-black text-info">Show less</button>}</div></>}
      <button type="button" onClick={() => setSendAll(!sendAll)} role="switch" aria-checked={sendAll} className={row + " w-full text-left"}><Icon name="flag" size={22} /><span className="flex-1 font-black">Send the questions to the admins</span><span className={`tgl ${sendAll ? "is-on" : ""}`} aria-hidden><i /></span></button>
      {msg && <p className="text-sm font-black text-bad-dark" role="alert">{msg}</p>}
      <CountPicker value={want} onChange={setWant} />
      <button type="button" disabled={busy || !!read} onClick={make} className="btn btn-theme w-full !min-h-14 !text-base">{busy ? "Making…" : "MAKE QUIZ AND CARDS"}</button>
      <p className="text-xs font-bold text-muted">Made automatically from your sentences. Check them against your source.</p>
    </section>
    {prog && <MakingBar pct={prog.pct} label={prog.label} />}
    {pickNotes && <div className="fixed inset-0 z-[80] flex items-end bg-black/50" onClick={() => setPickNotes(false)}><div className="mx-auto w-full max-w-md rounded-t-3xl bg-paper p-5 pb-8 text-ink" onClick={(e) => e.stopPropagation()}>
      <div className="mb-2 flex items-center"><h3 className="flex-1 text-lg font-bold">Pick your notes</h3><button type="button" onClick={() => setChosen(chosen.length === notes.length ? [] : notes.map((n) => n.id))} className="text-sm font-black text-info">{chosen.length === notes.length ? "None" : "All"}</button></div>
      <ul className="max-h-72 overflow-y-auto">{notes.map((n) => { const on = chosen.includes(n.id); return <li key={n.id}><button type="button" onClick={() => setChosen(on ? chosen.filter((x) => x !== n.id) : [...chosen, n.id])} className="flex w-full items-center gap-3 py-3 text-left"><span className="min-w-0 flex-1 truncate font-bold">{n.title || "Untitled note"}</span><span className="grid size-6 place-items-center rounded-full border-2" style={on ? { background: "var(--color-ok)", borderColor: "var(--color-ok)", color: "#fff" } : { borderColor: "var(--color-line)" }}>{on && <Icon name="check" size={14} />}</span></button></li>; })}</ul>
      <button type="button" disabled={!chosen.length} onClick={useNotes} className="btn mt-3 w-full disabled:opacity-50">Use {chosen.length || ""} {chosen.length === 1 ? "note" : "notes"}</button></div></div>}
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

const b64 = (buf: ArrayBuffer) => { const u = new Uint8Array(buf); let bin = ""; for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(bin); };
/** Keeps a copy of the file for 24 hours (then the database deletes it), so it can be used again without picking it twice. */
async function keepFile(f: File) {
  if (f.size > 6_000_000 || f.size === 0) return;
  try { await supabaseBrowser().from("temp_uploads").insert({ name: f.name.slice(0, 120), mime: f.type.slice(0, 100), size: f.size, data: b64(await f.arrayBuffer()) }); } catch { /* keeping is optional */ }
}
function RecentFiles({ onUse }: { onUse: (f: File) => void }) {
  const sb = supabaseBrowser(); const [items, setItems] = useState<{ id: string; name: string; expires_at: string }[]>([]); const [gone, setGone] = useState<string[]>([]);
  useEffect(() => { sb.rpc("temp_uploads_list").then(({ data }) => setItems(Array.isArray(data) ? data : [])); }, [sb]);
  const use = async (id: string, name: string, mime: string) => {
    const { data } = await sb.from("temp_uploads").select("data,mime").eq("id", id).maybeSingle(); if (!data) return;
    const bin = atob(data.data as string); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    onUse(new File([u], name, { type: (data.mime as string) || mime }));
  };
  const del = async (id: string) => { await sb.from("temp_uploads").delete().eq("id", id); setGone((g) => [...g, id]); };
  const shown = items.filter((i) => !gone.includes(i.id)); if (!shown.length) return null;
  const left = (iso: string) => { const h = Math.max(1, Math.round((new Date(iso).getTime() - Date.now()) / 3600000)); return `${h} h left`; };
  return (<div className="rounded-2xl border-2 border-line p-3 space-y-2"><p className="text-sm font-black">Your recent files <span className="font-bold text-muted">· deleted after 24 hours</span></p>
    <ul className="space-y-1.5">{shown.map((i) => <li key={i.id} className="flex items-center gap-2"><button type="button" onClick={() => use(i.id, i.name, "")} className="flex-1 min-w-0 text-left rounded-xl bg-snow px-3 py-2 text-sm font-bold truncate">{i.name}</button><span className="text-xs font-bold text-muted shrink-0">{left(i.expires_at)}</span><button type="button" aria-label={`Delete ${i.name} now`} onClick={() => del(i.id)} className="grid size-9 place-items-center rounded-xl border-2 border-line text-bad shrink-0"><Icon name="close" size={16} /></button></li>)}</ul></div>);
}
