"use client";
import { bookCover } from "@/components/LibraryView";
import { useOnline } from "@/lib/useOnline";
import { ExtractCover } from "@/components/PdfCover";
import { cheerFor } from "@/lib/cheer";
import { FlagButton } from "@/components/FlagButton";
import { Swipe } from "@/components/Swipe";
import { useEffect, useMemo, useRef, useState } from "react";
import { Md } from "@/components/ui";
import { Model3D } from "@/components/Model3D";
import { sfx } from "@/lib/sfx";
import { VideoFrame, warmVideo } from "@/components/VideoFrame";
import { sectionCheckAction, gradeXAction, setSectionDoneAction, markLessonProgressAction, saveChecksAction, type Checked } from "@/app/(app)/actions";
import { XAnswer, OptText } from "@/components/XQuestion";
import { isX, xInit, xReady, xAnswerText } from "@/lib/xq";

export type SecQ = { id: string; stem: string; image?: string | null; kind?: string; qtype?: string; payload?: import("@/lib/xq").XPayload | null; time_limit?: number; options: { id: string; text: string }[] };
export type Sec = { id: string; position: number; title: string; body: string; source: "slides" | "textbook" | "both"; textbook_ref: string; videos: { id: string; title: string; channel?: string }[]; slides?: { id: string; title: string; note?: string; kind?: "slides" | "textbook"; page?: number; x?: string; n?: string; r?: string; art?: string; mc?: string }[]; summary: string; checks: string[]; more?: SecQ[]; models?: { key: string; focus?: string[]; caption?: string }[]; status?: string; questions: SecQ[] };

export const SEC_COLORS = ["#1CB0F6", "#CE82FF", "#FF9600", "#FF4B4B", "#00B894", "#FF6FB5", "#4C6EF5", "#8E5BD9", "#F2B100", "#0FA3A3"];
const SRC = { slides: "From class slides", textbook: "From the textbook", both: "Slides and textbook" } as const;

/** All the videos of one section in one player: next and previous step through them, and next fades out on the last one. */
function SectionVideos({ vids, lessonId }: { vids: Sec["videos"]; lessonId: string }) {
  const [i, setI] = useState(0);
  useEffect(() => { warmVideo(); }, []);
  const v = vids[Math.min(i, vids.length - 1)];
  const prev = i > 0 ? vids[i - 1].id : null, next = i < vids.length - 1 ? vids[i + 1].id : null;
  const step = (to: string) => { const k = vids.findIndex((x) => x.id === to); if (k >= 0) setI(k); };
  const online = useOnline();
  // The video itself is streamed from YouTube, which does not allow saving it. Offline we keep the title and remember which ones were opened.
  useEffect(() => { try { const k = "xs-vids", m = JSON.parse(localStorage.getItem(k) ?? "{}"); if (!m[v.id]) { m[v.id] = { t: v.title, c: v.channel ?? "" }; localStorage.setItem(k, JSON.stringify(m)); } } catch { /* ignore */ } }, [v.id, v.title, v.channel]);
  if (!online) return (<div className="space-y-1.5">
    <div className="rounded-2xl border-2 border-line bg-paper grid place-items-center text-center px-4" style={{ aspectRatio: "16 / 9" }}>
      <div><div className="font-black">Video needs internet</div><div className="text-xs font-semibold text-muted mt-1">It will play here when you are back online. The notes above work offline.</div></div>
    </div>
    <div className="text-sm font-bold leading-snug">{v.title}{v.channel ? <span className="text-muted font-semibold"> · {v.channel}</span> : null}</div>
  </div>);
  return (<div className="space-y-1.5">
    <VideoFrame id={v.id} title={v.title} local={step} prev={prev} next={next} onEnd={() => { void markLessonProgressAction(lessonId, `video-${v.id}`); }} />
    <div className="text-sm font-bold leading-snug">{v.title}{v.channel ? <span className="text-muted font-semibold"> · {v.channel}</span> : null}</div>
    {vids.length > 1 && <div className="text-xs font-black text-muted">Video {i + 1} of {vids.length}</div>}
  </div>);
}

/** Preview of a textbook: the book's own cover when we have it, else its first page, else its name on a plain card. Never a blank tile. */
function BookThumb({ id, name, words }: { id: string; name: string; words?: string[] }) {
  const own = bookCover(name); const [bad, setBad] = useState(false);
  if (words?.length) return <ExtractCover id={id} words={words} fallback={<span style={{ display: "grid", placeItems: "center", width: "100%", height: "100%", padding: 6, textAlign: "center", fontWeight: 900, fontSize: 11, color: "#fff", background: "#2F4B7C" }}>{name.slice(0, 40)}</span>} />;
  if (own) return /* eslint-disable-next-line @next/next/no-img-element */ <img src={own} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />;
  if (!bad) return /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/api/thumb/${id}`} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={() => setBad(true)} />;
  return <span style={{ display: "grid", placeItems: "center", width: "100%", height: "100%", padding: 6, textAlign: "center", fontWeight: 900, fontSize: 11, lineHeight: 1.15, color: "#fff", background: "#2F4B7C" }}>{name.slice(0, 40)}</span>;
}

/** Preview of a slide file or a written-note pack. Physiology and biochemistry notes get the designed tile (subject colour, topic faint behind, lesson picture in front); everything else shows the file's first page, and the plain badge only if that fails. */
function SlideThumb({ x }: { x: NonNullable<Sec["slides"]>[number] }) {
  const [bad, setBad] = useState(false);
  const own = x.id.startsWith("own-"); const mod = (x.mc ?? "").slice(0, 3);
  const plain = <><span className="slide-ico">SLIDES</span><span className="slide-lines"><i /><i /><i /></span></>;
  if (own && (mod === "PHS" || mod === "BCH") && x.art) {
    return (<span style={{ position: "absolute", inset: 0, display: "block", overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={x.art} alt="" decoding="async" style={{ position: "absolute", inset: "-12%", width: "124%", height: "124%", objectFit: "cover", filter: "blur(10px) saturate(1.05)" }} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={x.art} alt="" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
    </span>);
  }
  if (x.id.startsWith("own-auto-")) {
    const bg = mod === "ANA" ? "linear-gradient(135deg,#B58CF0,#8C5CD9)" : mod === "PHS" ? "linear-gradient(135deg,#FFC2A8,#F6A88C)" : mod === "BCH" ? "linear-gradient(135deg,#4FC3F7,#1CB0F6)" : "linear-gradient(135deg,#FFD84D,#FFC800)";
    const nm = x.title.replace(/^Written slides:\s*/, "").slice(0, 44);
    return (<span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 6, textAlign: "center", background: bg, color: "#fff", fontWeight: 900, fontSize: 12, lineHeight: 1.15, textShadow: "0 1px 0 rgba(0,0,0,.18)", overflow: "hidden" }}>{nm}</span>);
  }
  const src = x.id.startsWith("own-auto-") ? `/api/thumb/${x.id}` : own ? `/own/${x.id.replace(/^own-/, "")}.jpg` : `/api/thumb/${x.id}`;
  if (bad) return plain;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" decoding="async" onError={() => setBad(true)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />;
}
function SlideLink({ x, lessonId }: { x: NonNullable<Sec["slides"]>[number]; lessonId: string }) {
  const book = x.kind === "textbook";
  const [gone, setGone] = useState(false);
  useEffect(() => { if (x.x) try { setGone(!!localStorage.getItem(`xs-miss:${x.id}:${x.x}`)); } catch { /* ignore */ } }, [x.id, x.x]);
  if (gone) return null;
  return (<a className="slide-card" onClick={(e) => { if (!book && !x.x) void markLessonProgressAction(lessonId, `slides-${x.id}`); const a = e.currentTarget; if (!a.href.includes("&b=")) a.href += `&b=${encodeURIComponent(location.pathname + location.search)}`; }} href={`/view?k=${book ? "textbook" : "slides"}${x.x && !x.page ? `&x=${encodeURIComponent(x.x)}&n=${encodeURIComponent(x.n ?? "")}${x.r ? `&r=${x.r}` : ""}` : ""}&id=${encodeURIComponent(x.id)}${x.page ? `&p=${x.page}` : ""}`}>
    <span className={`slide-thumb ${book ? "book" : ""}`} aria-hidden>{book ? <BookThumb id={x.id} words={x.x && !x.page ? x.x.split(",") : undefined} name={x.title.includes(": ") ? x.title.slice(x.title.indexOf(": ") + 2) : x.title} /> : <SlideThumb x={x} />}</span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-black leading-snug">{x.title}{book && x.page ? `, page ${x.page}` : ""}</span>
      {x.note && <span className="block text-xs font-semibold text-muted leading-snug">{x.note}</span>}
      <span className="block text-sm font-black text-info mt-0.5">Click to study more →</span></span></a>);
}

export function Practice({ qs, extra = [], count = 20 }: { qs: SecQ[]; extra?: SecQ[]; count?: number }) {
  const set = useMemo(() => { const sh = (a: SecQ[]) => [...a].sort(() => Math.random() - 0.5); const own = sh(qs).slice(0, count); const ids = new Set(own.map((x) => x.id)); return own.length >= count ? own : [...own, ...sh(extra).filter((x) => !ids.has(x.id))].slice(0, count); }, [qs, extra, count]);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [fb, setFb] = useState<(Checked & { key?: unknown }) | null>(null);
  const [good, setGood] = useState(0);
  const [busy, setBusy] = useState(false);
  const [again, setAgain] = useState(0);
  const q = set[i];
  const x = !!q && isX(q);
  const [val, setVal] = useState<unknown>(null);
  useEffect(() => { if (q) setVal(isX(q) ? xInit(q) : null); }, [q?.id, again]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!q) return (<div className="rounded-2xl bg-ok-soft border-2 border-ok p-4 text-center space-y-2">
    <div className="text-xl font-black text-ok-dark">{good} of {set.length} correct</div>
    <p className="text-sm font-bold text-ok-dark">Practice questions on this section do not cost hearts or change your XP.</p>
    <button className="btn" onClick={() => { setI(0); setGood(0); setChosen(null); setFb(null); setAgain((a) => a + 1); }}>Try again</button></div>);
  const ready = x ? xReady(q, val) : !!chosen;
  const check = async () => {
    if (!ready || busy) return; setBusy(true);
    if (x) { const g = await gradeXAction(q.id, val); setBusy(false); if (!g) { setI(i + 1); return; } setFb({ correct: g.correct, correct_option_id: g.option, explanation: g.explanation, key: g.key }); if (g.correct) { setGood((n) => n + 1); sfx.correct(); } else sfx.wrong(); return; }
    const r = await sectionCheckAction(q.id, chosen!); setBusy(false);
    if (!r) { setI(i + 1); setChosen(null); return; }
    setFb(r); if (r.correct) { setGood((g) => g + 1); sfx.correct(); } else sfx.wrong();
  };
  return (<div className="space-y-3" key={again}>
    <div className="text-xs font-black uppercase tracking-widest text-muted flex items-center gap-2">Practice {i + 1} of {set.length}{q.kind === "clinical" && <span className="sec-chip !bg-bad-soft !text-bad-dark">Clinical</span>}</div>
    <div className="font-black text-lg leading-snug">{q.stem}</div>
    {q.image && <figure className="qfig"><img src={`/media/${q.image}`} alt="Diagram for this question." loading="lazy" /></figure>}
    {x ? <XAnswer q={q} value={val} onChange={setVal} locked={!!fb} result={fb ? { correct: fb.correct, key: fb.key } : null} /> : <div className="space-y-2">{q.options.map((o, k) => { const on = chosen === o.id; const right = fb && fb.correct_option_id === o.id; const wrong = fb && on && !fb.correct; return (
      <label key={o.id} className={`flex items-center gap-3 rounded-2xl border-2 border-b-4 p-3 font-bold ${fb ? "cursor-default" : "cursor-pointer"} ${right ? "opt-ok" : wrong ? "opt-bad" : on ? "border-info bg-info-soft text-info-dark" : "border-line"}`}>
        <input type="radio" className="sr-only" name={`sp-${q.id}`} checked={on} disabled={!!fb} onChange={() => setChosen(o.id)} />
        <span className="grid place-items-center size-6 rounded-md border-2 text-xs font-black border-line text-muted">{String.fromCharCode(65 + k)}</span><OptText t={o.text} /></label>); })}</div>}
    {fb && <div className={`rounded-2xl p-3 text-sm font-bold ${fb.correct ? "fb-ok" : "fb-bad"}`}><span className="flex items-start justify-between gap-2"><b>{fb.correct ? cheerFor(q.id, good) : "Not quite."}</b><FlagButton questionId={q.id} /></span>{!fb.correct && x ? ` Answer: ${xAnswerText(q, fb.key)}.` : ""} {fb.explanation}</div>}
    {fb ? <button className="btn btn-theme w-full" onClick={() => { setI(i + 1); setChosen(null); setFb(null); }}>{i + 1 < set.length ? "Next" : "See result"}</button>
      : <button className="btn btn-theme w-full" disabled={!ready || busy} onClick={check}>{busy ? "Checking" : "Check"}</button>}
  </div>);
}

/** Notes as drop-down sections with ticks, videos, optional practice, then summary and self-check. */
export type Card = { id: string; front: string; back: string; image?: string | null; image_back?: string | null; section_id?: string | null };

export function Flashcards({ cards }: { cards: Card[] }) {
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const c = cards[order[i]];
  if (!c) return null;
  const go = (d: number) => { setFlip(false); setI((x) => Math.min(order.length - 1, Math.max(0, x + d))); };
  const mark = (ok: boolean) => { setKnown((k) => { const n = new Set(k); if (ok) n.add(c.id); else n.delete(c.id); return n; }); go(1); };
  return (<div className="space-y-3">
    <div className="fc-bar"><span style={{ width: `${((i + 1) / order.length) * 100}%` }} /></div>
    <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest"><span className="fc-chip">Card {i + 1} of {order.length}</span><span className="fc-chip ok">{known.size} known</span></div>
    <Swipe onNext={() => go(1)} onPrev={() => go(-1)} canNext={i < order.length - 1} canPrev={i > 0}>
    <button type="button" className={`fc-card ${flip ? "flip" : ""}`} onClick={() => setFlip((f) => !f)} aria-label={flip ? "Show the question" : "Show the answer"}>
      <span className="fc-face fc-front"><span className="fc-tag">Question</span>{c.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/media/${c.image}`} alt="" loading="lazy" />}<span className="fc-text">{c.front}</span><span className="fc-hint">Tap to flip</span></span>
      <span className="fc-face fc-back"><span className="fc-tag">Answer</span>{c.image_back && /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/media/${c.image_back}`} alt="" loading="lazy" />}<span className="fc-text">{c.back}</span><span className="fc-hint">Tap to flip back</span></span>
    </button>
    </Swipe>
    <div className="grid grid-cols-3 gap-2"><button type="button" className="fc-btn again" onClick={() => mark(false)}>Again</button><button type="button" className="fc-btn skip" onClick={() => go(1)} disabled={i >= order.length - 1}>Skip</button><button type="button" className="fc-btn got" onClick={() => mark(true)}>Got it</button></div>
    <div className="flex gap-2"><button type="button" className="fc-btn skip flex-1" onClick={() => go(-1)} disabled={i === 0}>Back</button><button type="button" className="fc-btn skip flex-1" onClick={() => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)); setI(0); setFlip(false); }}>Shuffle</button></div>
  </div>);
}

export function Sections({ lessonId, sections, done: doneIds, ticks: savedTicks = {}, cards = [], onChecks }: { lessonId: string; sections: Sec[]; done: string[]; ticks?: Record<string, boolean>; cards?: Card[]; onChecks?: (left: number) => void }) {
  const [open, setOpen] = useState<string | null>(sections[0]?.id ?? null);
  const [done, setDone] = useState<Set<string>>(new Set(doneIds));
  const [practice, setPractice] = useState<string | null>(null);
  const [deck, setDeck] = useState<string | null>(null);
  const [ticks, setTicks] = useState<Record<string, boolean>>(savedTicks);
  // Remember exactly where the learner was (open section and scroll) so coming back from a textbook, slide or video lands in the same place.
  const posKey = `xs-pos:${lessonId}`;
  const openRef = useRef(open); openRef.current = open;
  useEffect(() => {
    try {
      const sv = JSON.parse(sessionStorage.getItem(posKey) ?? "null") as { open: string | null; y: number } | null;
      if (sv) { sessionStorage.removeItem(posKey); if (sv.open === null || sections.some((x) => x.id === sv.open)) setOpen(sv.open); const go = () => window.scrollTo(0, sv.y); requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 150); setTimeout(go, 500); }
    } catch { /* none saved */ }
    const save = (e: MouseEvent) => { const a = (e.target as Element | null)?.closest?.("a[href^='/view']"); if (a) try { sessionStorage.setItem(posKey, JSON.stringify({ open: openRef.current, y: window.scrollY })); } catch { /* full */ } };
    document.addEventListener("click", save, true); return () => document.removeEventListener("click", save, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posKey]);
  const openSec = (id: string) => {
    const next = open === id ? null : id; setOpen(next);
    if (next) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`sec-${next}`)?.scrollIntoView({ block: "start", behavior: "smooth" })));
  };
  const toggle = async (id: string) => {
    const now = !done.has(id); const n = new Set(done); if (now) n.add(id); else n.delete(id); setDone(n); if (now) sfx.tap();
    const r = await setSectionDoneAction(id, now); if (r.error) { const b = new Set(n); if (now) b.delete(id); else b.add(id); setDone(b); }
  };
  // Final deck: lesson-wide cards, held to 70 to 100. Short decks are topped up with evenly spread section cards; long ones are cut at 100.
  const finalCards = useMemo(() => {
    const own = cards.filter((c) => !c.section_id); const rest = cards.filter((c) => c.section_id);
    let out = own.slice(0, 100);
    if (out.length < 70 && rest.length) { const need = Math.min(70 - out.length, rest.length); const step = rest.length / need; for (let i = 0; i < need; i++) out.push(rest[Math.floor(i * step)]); }
    return out;
  }, [cards]);
  const checksLeft = sections.reduce((a, x) => a + x.checks.filter((_, k) => !ticks[`${x.id}:${k}`]).length, 0);
  useEffect(() => { onChecks?.(checksLeft); }, [checksLeft]); // eslint-disable-line react-hooks/exhaustive-deps
  const saveT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tick = (k: string) => { const n = { ...ticks, [k]: !ticks[k] }; setTicks(n); if (saveT.current) clearTimeout(saveT.current); saveT.current = setTimeout(() => { saveChecksAction(lessonId, n); }, 700); };
  return (<div className="space-y-3">
    <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest text-muted"><span>{done.size} of {sections.length} sections done</span><span>Reading is optional</span></div>
    {sections.map((s, n) => { const isOpen = open === s.id; const d = done.has(s.id); return (
      <section key={s.id} id={`sec-${s.id}`} className="sec" style={{ scrollMarginTop: 80 }}>
        <button type="button" className="sec-h" aria-expanded={isOpen} onClick={() => openSec(s.id)}>
          <span className={`sec-n ${d ? "done" : ""}`} style={d ? undefined : { background: SEC_COLORS[n % SEC_COLORS.length], borderColor: SEC_COLORS[n % SEC_COLORS.length], color: "#fff" }}>{d ? "✓" : n + 1}</span>
          <span className="flex-1 min-w-0"><span className="block text-lg leading-tight">{s.title}</span>
            <span className="sec-chip">{SRC[s.source]}</span>{s.status && s.status !== "published" && <span className="sec-chip ml-1 !bg-gold-soft !text-gold-deep">Draft preview</span>}</span>
          <span className="text-muted font-black" aria-hidden>{isOpen ? "▲" : "▼"}</span></button>
        {isOpen && <div className="px-4 pb-4 space-y-4">
          <Md text={s.body} />
          {(s.models ?? []).map((mm, k) => <Model3D key={k} modelKey={mm.key} focus={mm.focus} caption={mm.caption} />)}
          {s.source !== "slides" && s.textbook_ref && <p className="text-xs font-bold text-muted border-l-4 border-ok pl-3">Textbook reference: {s.textbook_ref}</p>}
          {s.videos.length > 0 && <div className="space-y-3"><div className="font-black text-lg">Watch to understand it better</div><SectionVideos vids={s.videos} lessonId={lessonId} /></div>}
          {(s.slides ?? []).length > 0 && <div className="space-y-2"><div className="font-black text-lg">Study the slides and textbook</div>{(s.slides ?? []).map((x) => <SlideLink key={`${x.id}-${x.page ?? 0}`} x={x} lessonId={lessonId} />)}</div>}
          {(() => { const mine = cards.filter((c) => c.section_id === s.id).slice(0, 50); return (<div className="flex flex-col gap-2 pt-1">
            <button type="button" className={`btn w-full ${d ? "btn-ok" : ""}`} aria-pressed={d} onClick={() => toggle(s.id)}>{d ? "Section finished ✓" : "I finished this section"}</button>
            {(s.questions.length > 0 || mine.length > 0) && <div className="grid grid-cols-2 gap-2">
              {s.questions.length > 0 && <button type="button" className={`btn !min-h-10 !text-sm ${practice === s.id ? "btn-theme" : ""}`} aria-pressed={practice === s.id} onClick={() => setPractice(practice === s.id ? null : s.id)}>Practice test</button>}
              {mine.length > 0 && <button type="button" className={`btn !min-h-10 !text-sm ${deck === s.id ? "btn-theme" : ""}`} aria-pressed={deck === s.id} onClick={() => setDeck(deck === s.id ? null : s.id)}>Flashcards · {mine.length}</button>}
            </div>}
            {practice === s.id && s.questions.length > 0 && <div className="rounded-2xl border-2 border-line p-3"><Practice qs={s.questions} extra={s.more ?? []} /></div>}
            {deck === s.id && mine.length > 0 && <div className="rounded-2xl border-2 border-line p-3"><Flashcards key={s.id} cards={mine} /></div>}
          </div>); })()}
          </div>}
      </section>); })}
    {finalCards.length > 0 && <section className="fc-sec"><div className="fc-head"><span className="fc-badge">{finalCards.length}</span><div><h2 className="text-xl text-white">Final flashcards</h2><p className="text-sm font-bold text-white/85">Every section together. Say the answer out loud, then flip to check. Repeat as often as you like.</p></div></div><div className="p-4"><Flashcards cards={finalCards} /></div></section>}
    <section id="check-yourself" className="sec p-4 space-y-4" style={{ scrollMarginTop: 80 }}>
      <h2 className="text-xl">Summary notes</h2>
      {sections.map((s) => s.summary && <div key={s.id}><div className="font-black text-sm uppercase tracking-widest text-muted mb-1">{s.title}</div><Md text={s.summary} /></div>)}
      <h2 className="text-xl pt-2">Check yourself</h2>
      <div className="space-y-2">{sections.map((s) => s.checks.map((c, k) => { const key = `${s.id}:${k}`; return (
        <label key={key} className="flex items-start gap-3 font-bold cursor-pointer"><input type="checkbox" className="mt-1 size-5 accent-[var(--t,#58A700)]" checked={!!ticks[key]} onChange={() => tick(key)} /><span>{c}</span></label>); }))}</div>
      <a href="/library" className="flex items-center gap-3 rounded-2xl border-2 border-line p-3 font-bold hover:bg-snow">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/ccmas-ken.png" alt="" width={48} height={48} className="size-12 rounded-xl bg-white shrink-0" />
        <span className="min-w-0"><span className="block font-black">CCMAS with Ken videos</span><span className="block text-xs text-muted">Whiteboard videos for ANA, PHS and BCH, in the Library.</span></span></a>
      <p className="text-sm font-semibold text-muted">{checksLeft > 0 ? `Tick every box above to show you can do each thing. ${checksLeft} left. The quiz opens when all are ticked.` : "All ticked. You can start the quiz below."}</p>
    </section>
  </div>);
}
