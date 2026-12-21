"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { buildFromText } from "@/lib/textQuiz";
import { MakingBar, tick } from "@/components/MakingBar";
import { CountPicker } from "@/components/CountPicker";

type Doc = { getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: unknown[] }> }> };
const MAXP = 200;

/** Make a Blitz and flashcards from the page you are on, a range of pages, or the whole file. */
export function PdfQuizSheet({ doc, pages, cur, label, onClose }: { doc: Doc; pages: number[]; cur: number; label: string; onClose: () => void }) {
  const router = useRouter();
  const first = pages[0] ?? 1, last = pages[pages.length - 1] ?? 1, here = pages[cur] ?? first;
  const [mode, setMode] = useState<"page" | "range" | "all">("page");
  const [from, setFrom] = useState(here), [to, setTo] = useState(Math.min(last, here + 4));
  const [want, setWant] = useState(20);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(""); const [prog, setProg] = useState<{ pct: number; label: string } | null>(null);
  const pick = () => {
    if (mode === "page") return [here];
    const a = Math.max(first, Math.min(from, to)), b = Math.min(last, Math.max(from, to));
    const list = pages.filter((p) => p >= (mode === "all" ? first : a) && p <= (mode === "all" ? last : b));
    return list;
  };
  const make = async () => {
    setMsg(""); let list = pick();
    if (list.length === 0) { setMsg("No pages in that range."); return; }
    if (list.length > MAXP) { list = list.slice(0, MAXP); }
    setBusy(true);
    try {
      let text = "";
      let done = 0; for (const p of list) { setProg({ pct: 5 + (done++ / list.length) * 60, label: `Reading page ${p}` }); try { const tc = await (await doc.getPage(p)).getTextContent(); text += (tc.items as { str?: string }[]).map((x) => x.str ?? "").join(" ").replace(/\s+/g, " ") + ". "; } catch { /* skip page */ } }
      text = text.trim();
      if (text.length < 200) { setMsg(list.length === 1 ? "This page has too little readable text. Try a range of pages." : "Not enough readable text in these pages. Scanned pages cannot be read."); setProg(null); setBusy(false); return; }
      setProg({ pct: 75, label: `Writing ${want} questions` }); await tick();
      const { qs, cards } = buildFromText(text, want);
      if (!qs.length && !cards.length) { setProg(null); setMsg("Could not find full sentences to build from."); setBusy(false); return; }
      if (qs.length < want) setMsg(`Made ${qs.length} of ${want}: that is all this text can carry. Choose more pages for more.`);
      const t = list.length === 1 ? `${label}, page ${list[0]}` : `${label}, pages ${list[0]} to ${list[list.length - 1]}`;
      const { data, error } = await supabaseBrowser().rpc("text_set_save", { p_title: t.slice(0, 80), p_module: "", p_body: text.slice(0, 400000), p_qs: qs, p_cards: cards });
      if (error || !data) { setProg(null); setMsg("Could not save. Try again."); setBusy(false); return; }
      setProg({ pct: 100, label: "Done" });
      router.push(`/blitz/mine/${data as string}`);
    } catch { setProg(null); setMsg("Could not read this file."); setBusy(false); }
  };
  const Opt = ({ k, t }: { k: typeof mode; t: string }) => <button type="button" onClick={() => setMode(k)} aria-pressed={mode === k} className="w-full text-left rounded-2xl border-2 px-4 min-h-12 font-black" style={{ borderColor: mode === k ? "var(--color-info)" : "var(--color-line)", background: mode === k ? "color-mix(in srgb, var(--color-info) 12%, transparent)" : "transparent" }}>{t}</button>;
  return <>{prog && <MakingBar pct={prog.pct} label={prog.label} />}{createPortal(<div className="confirm-back" style={{ zIndex: 95 }} role="dialog" aria-modal="true" aria-label="Quiz me" onClick={onClose}>
    <div className="confirm-sheet" onClick={(e) => e.stopPropagation()} style={{ justifyItems: "stretch", textAlign: "left" }}>
      <h2 className="text-xl text-center">Quiz me on this</h2>
      <Opt k="page" t={`This page (${here})`} />
      <Opt k="range" t="A range of pages" />
      {mode === "range" && <div className="flex items-center gap-3"><label className="flex-1 text-sm font-black">From<input type="number" inputMode="numeric" min={first} max={last} value={from} onChange={(e) => setFrom(Number(e.target.value) || first)} className="input w-full" /></label><label className="flex-1 text-sm font-black">To<input type="number" inputMode="numeric" min={first} max={last} value={to} onChange={(e) => setTo(Number(e.target.value) || last)} className="input w-full" /></label></div>}
      <Opt k="all" t={`Everything (pages ${first} to ${last})`} />
      {(mode === "all" && last - first + 1 > MAXP || mode === "range" && Math.abs(to - from) + 1 > MAXP) && <p className="text-xs font-bold text-muted">Up to {MAXP} pages at a time. It starts from the first page you chose.</p>}
      <CountPicker value={want} onChange={setWant} />
      {msg && <p className="text-sm font-black text-bad-dark" role="alert">{msg}</p>}
      <button type="button" disabled={busy} onClick={make} className="btn btn-theme w-full !min-h-14 !text-base">{busy ? "Reading the pages…" : "MAKE BLITZ AND FLASHCARDS"}</button>
      <button type="button" onClick={onClose} className="w-full min-h-12 font-black text-muted">Close</button>
    </div></div>, document.body)}</>;
}
