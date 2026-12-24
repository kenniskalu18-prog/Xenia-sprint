"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { PartQuiz } from "@/app/(app)/atlas/quiz/quiz";
import type { SecQ } from "@/components/Sections";
import type { OQ } from "@/lib/offline";
import type { GenQ, GenCard } from "@/lib/textQuiz";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Icon } from "@/components/Icons";
import { Bee } from "@/components/Bee";
import { SuggestQuestions } from "@/components/SuggestQuestions";

const STYLES = [["mcq", "Multiple choice"], ["fill", "Fill in the blank"], ["tf", "True or false"], ["mix", "Mix"]] as const;
type Style = (typeof STYLES)[number][0];

/** Turns a saved fill-the-gap question into the kind the learner picked. */
function styled(q: GenQ, k: number, style: Style): { sq: SecQ; ok: string | null; key: unknown } {
  const kind = style === "mix" ? (["mcq", "fill", "tf"] as const)[k % 3] : style;
  const text = q.stem.replace(/^Fill in the blank:\s*/, "");
  const right = q.options.find((o) => o.id === q.ok)?.text;
  if (!right || !text.includes("_____")) return { sq: { id: q.id, stem: q.stem, options: q.options }, ok: q.ok, key: null };
  if (kind === "fill") return { sq: { id: q.id, stem: "Tap the missing word.", options: q.options, qtype: "fill", payload: { text: text.replace("_____", "___"), bank: [...q.options].sort(() => Math.random() - 0.5).map((o) => o.text) } }, ok: q.ok, key: [right] };
  if (kind === "tf") {
    const truth = Math.random() < 0.5; const wrong = q.options.filter((o) => o.id !== q.ok);
    const word = truth || !wrong.length ? right : wrong[Math.floor(Math.random() * wrong.length)].text;
    const t = word === right;
    return { sq: { id: q.id, stem: `True or false: ${text.replace("_____", () => word)}`, options: [{ id: `${q.id}t`, text: "True" }, { id: `${q.id}f`, text: "False" }] }, ok: t ? `${q.id}t` : `${q.id}f`, key: null };
  }
  return { sq: { id: q.id, stem: `Which word completes this? ${text}`, options: q.options }, ok: q.ok, key: null };
}

type Res = { name: string; username: string; score: number; total: number; at: string };

function Cards({ cards }: { cards: GenCard[] }) {
  const [i, setI] = useState(0), [back, setBack] = useState(false);
  const c = cards[i];
  if (!c) return <p className="font-bold text-muted text-center py-8">No flashcards could be made from this text.</p>;
  const go = (d: number) => { setI((i + d + cards.length) % cards.length); setBack(false); };
  return (<div className="space-y-4">
    <button type="button" onClick={() => setBack(!back)} aria-label={back ? "Show the question" : "Show the answer"} className="w-full min-h-[260px] rounded-3xl border-2 border-b-4 border-line bg-paper p-6 grid place-items-center text-center active:translate-y-px">
      <span><span className="block text-xs font-black uppercase tracking-widest text-muted mb-3">{back ? "Answer" : "Question"}</span><span className="block text-xl font-black leading-snug">{back ? c.back : c.front}</span></span></button>
    <div className="flex items-center gap-3"><button type="button" aria-label="Previous card" onClick={() => go(-1)} className="grid size-12 place-items-center rounded-full border-2 border-line"><Icon name="back" size={22} /></button>
      <div className="flex-1 text-center text-sm font-black text-muted">{i + 1} of {cards.length}</div>
      <button type="button" aria-label="Next card" onClick={() => go(1)} className="grid size-12 place-items-center rounded-full border-2 border-line" style={{ transform: "scaleX(-1)" }}><Icon name="back" size={22} /></button></div></div>);
}

/** Quiz, flashcards and sharing for a set made from the learner's own text. */
export function TextSetRunner({ setId, title, qs, cards, by, mine, code, back, initialCode }: { setId: string | null; title: string; qs: GenQ[]; cards: GenCard[]; by?: string | null; mine: boolean; code?: string | null; back: string; initialCode?: string | null }) {
  const [tab, setTab] = useState<"quiz" | "cards" | "share" | "bank">("quiz");
  const [playing, setPlaying] = useState(false), [see, setSee] = useState(false), [shareCode, setShareCode] = useState<string | null>(initialCode ?? code ?? null);
  const [res, setRes] = useState<Res[] | null>(null), [msg, setMsg] = useState("");
  const [n, setN] = useState(Math.min(15, qs.length)), [timed, setTimed] = useState(false), [style, setStyle] = useState<Style>("mix");
  const sb = supabaseBrowser();
  const { secs, local } = useMemo(() => {
    const m = new Map<string, OQ>(); const list: SecQ[] = qs.map((q, k) => { const { sq, ok, key } = styled(q, k, style); m.set(q.id, { ...sq, lesson_id: "text", d: 1, position: k, ok, ex: q.ex, key }); return sq; });
    return { secs: list, local: m };
  }, [qs, style]);
  const link = typeof window !== "undefined" && shareCode ? `${window.location.origin}/blitz/shared/${shareCode}` : "";
  const makeLink = async () => { if (!setId) return; const { data, error } = await sb.rpc("text_set_share", { p_id: setId }); if (error) { setMsg("Could not make a link."); return; } setShareCode(data as string); };
  const send = async () => { if (!link) return; const text = `Try this quiz on Xenia Sprint: ${title}`; try { if (navigator.share) { await navigator.share({ title: "Xenia Sprint", text, url: link }); return; } } catch { /* cancelled */ } try { await navigator.clipboard.writeText(`${text} ${link}`); setMsg("Link copied."); } catch { setMsg(link); } };
  const loadRes = async () => { if (!setId) return; const { data } = await sb.rpc("text_set_results", { p_set: setId }); setRes((data as Res[]) ?? []); };

  if (playing) return <PartQuiz qs={secs} count={n} title={title} timed={timed} leave={back} local={local}
    onDone={async (good, total) => { if (setId) await sb.rpc("text_set_submit", { p_set: setId, p_score: good, p_total: total, p_share: see && !mine }); return null; }}
    practiceNote="Practice only: no hearts lost and no XP." />;

  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center gap-3"><Link href={back} aria-label="Back" className="text-ink"><Icon name="back" size={26} /></Link><div className="min-w-0"><h1 className="text-2xl leading-tight truncate">{title}</h1>{by && <p className="text-sm font-bold text-muted">Shared by {by}</p>}</div></div>
    <div className="flex gap-2" role="tablist">{(["quiz", "cards", ...(mine ? (setId ? ["share", "bank"] : ["share"]) : [])] as const).map((k) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k as "quiz"); if (k === "share") void loadRes(); }} className={`px-4 py-2 rounded-full border-2 font-black text-sm ${tab === k ? "border-gold bg-gold-soft text-gold-deep" : "border-line"}`}>{k === "quiz" ? "Blitz" : k === "cards" ? "Flashcards" : k === "bank" ? "Suggest" : "Share"}</button>)}</div>
    {tab === "quiz" && (qs.length === 0
      ? <div className="text-center space-y-2 py-6"><Bee pose="encourage" size={120} /><p className="font-bold text-muted">Not enough in this text to make questions. Paste a longer passage with full sentences.</p></div>
      : <div className="space-y-4"><div className="rounded-2xl border-2 border-line p-4 space-y-3">
          <p className="font-black">{qs.length} questions ready</p>
          <div role="group" aria-label="Question type" className="grid grid-cols-2 gap-2">{STYLES.map(([k, l]) => <button key={k} type="button" aria-pressed={style === k} onClick={() => setStyle(k)} className={`rounded-xl border-2 border-b-4 px-2 min-h-11 text-sm font-black ${style === k ? "border-info text-info" : "border-line"}`}>{l}</button>)}</div>
          {qs.length > 5 && <label className="block text-sm font-bold">How many: {n}<input type="range" min={5} max={Math.min(40, qs.length)} value={n} onChange={(e) => setN(Number(e.target.value))} className="w-full" aria-label="How many questions" /></label>}
          <label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="size-5" />Timed. Harder questions get more time.</label>
          {!mine && setId && <label className="flex items-center gap-3 text-sm font-bold"><input type="checkbox" checked={see} onChange={(e) => setSee(e.target.checked)} className="size-5" />Let {by ?? "the owner"} see my result</label>}
        </div><button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setPlaying(true)}>START BLITZ</button></div>)}
    {tab === "cards" && <Cards cards={cards} />}
    {tab === "bank" && mine && setId && <SuggestQuestions setId={setId} qs={qs} />}
    {tab === "share" && mine && (<div className="space-y-4">
      <p className="font-semibold text-muted">Send this link to friends. They get the same questions and flashcards, and can tick a box to let you see how they did.</p>
      {shareCode ? <div className="rounded-2xl border-2 border-line p-3 break-all font-bold text-sm">{link}</div> : <button type="button" className="btn w-full" onClick={makeLink}>Make a link</button>}
      {shareCode && <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={send}>SHARE LINK</button>}
      {msg && <p className="text-sm font-black text-info text-center" role="status">{msg}</p>}
      <div><h2 className="text-lg mb-1">Results people shared with you</h2>
        {res === null ? <div className="skel h-12" /> : res.length === 0 ? <p className="text-sm font-bold text-muted">No one has shared a result yet.</p>
          : <ul className="divide-y divide-line">{res.map((r, i) => <li key={i} className="flex items-center justify-between py-2.5"><Link href={`/u/${r.username}`} className="font-black">{r.name}</Link><span className="font-black tabular-nums">{r.score}/{r.total}</span></li>)}</ul>}</div>
    </div>)}
  </div>);
}
