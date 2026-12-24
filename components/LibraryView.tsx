"use client";
import { DuoFilters, duo } from "@/components/DuoFilters";
import { PracticeButton } from "@/components/PracticeButton";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { ProgressRing } from "@/components/ProgressRing";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { moduleCover } from "@/lib/moduleArt";
import { createPortal } from "react-dom";
import { themeFor, subjectOfCode } from "@/lib/theme";
import { PdfCover } from "@/components/PdfCover";
import { openPdf } from "@/lib/pdf";
import { DiagramDeck, type DiagramGroup } from "@/components/DiagramDeck";
import { type Card } from "@/components/Sections";
import { MixDeck } from "@/components/MixDeck";
import { libraryFlashAction, setLibraryDoneAction, saveLibraryTotalAction } from "@/app/(app)/actions";

export type LibItem = { key: string; kind: "slides" | "textbook" | "video"; title: string; id: string; topic: string; sort: number; where: string; blurb?: string; channel?: string; art?: string; fallback?: string; cov?: string; tile?: string; x?: string; n?: string; r?: string; pages?: { label: string; page: number }[] };
const TABS = [["slides", "Slides"], ["textbook", "Textbooks"], ["video", "Videos"], ["diagrams", "Cards"]] as const;
const href = (it: LibItem, code: string, page?: number) => /^https:\/\//.test(it.id) ? it.id : `/view?k=${it.x ? "textbook" : it.kind}${it.x ? `&x=${encodeURIComponent(it.x)}&n=${encodeURIComponent(it.n ?? "")}${it.r ? `&r=${it.r}` : ""}` : ""}&id=${encodeURIComponent(it.id)}${page ? `&p=${page}` : ""}&b=${encodeURIComponent(`/library/${code}`)}`;

// Top label colours: a different one for each neighbouring tile so lessons are easy to tell apart (the rest of the tile keeps the subject colour).
const LABELS = ["#1CB0F6", "#58CC02", "#FF9600", "#FF4B4B", "#FF86D0", "#14B8A6", "#FFC800", "#2B70C9"];
const TONES = ["var(--t)", "var(--t-d)", "var(--t-hi)", "var(--t-deep)", "var(--t)", "var(--t-d)"]; // always the subject colour: purple anatomy, peach physiology, blue biochemistry
const COVERS = [["#0F766E", "#14B8A6"], ["#1E3A8A", "#3B82F6"], ["#B91C1C", "#F87171"], ["#166534", "#4ADE80"], ["#6D28D9", "#A78BFA"], ["#C2410C", "#FB923C"]];
/** Front covers of the class textbooks, kept as small files in the app so they are always there. */
const BOOK_COVERS: [RegExp, string][] = [[/^guyton/i, "guyton"], [/^essentials of (medical )?physiology/i, "essentials"], [/^competency based/i, "competency"], [/yogesh/i, "yogesh"], [/textbook of clinical embryology/i, "clinical-embryology"], [/developing human/i, "developing-human"], [/langman/i, "langman"], [/^lehninger/i, "lehninger"], [/^vasudevan/i, "vasudevan"], [/^lippincott/i, "lippincott"]];
export const bookCover = (title: string) => { const h = BOOK_COVERS.find(([r]) => r.test(title)); return h ? `/books/${h[1]}.jpg` : undefined; };
const TXT = ["#0F766E", "#1E3A8A", "#9F1239", "#166534", "#6D28D9", "#B45309"];
/** A plain title cover for a book whose first page could not be drawn: the book's own name, never a picture. */
function BookCover({ it }: { it: LibItem }) {
  let h = 0; for (const c of it.title) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (<span className="lib-thumb book" style={{ width: "100%", height: "100%", background: TXT[h % TXT.length], color: "#fff", display: "grid", placeItems: "center", padding: 10, textAlign: "center", fontWeight: 900, fontSize: 13, lineHeight: 1.2 }}>{it.title.split(/[:(]/)[0].trim().slice(0, 48)}</span>);
}
function TopicPic({ it }: { it: LibItem }) {
  const srcs = (it.kind === "video" ? [`https://i.ytimg.com/vi/${it.id}/mqdefault.jpg`, it.fallback] : (it.kind === "slides" && !it.x ? [it.id.startsWith("own-") && !it.id.startsWith("own-auto-") ? `/own/${it.id.replace(/^own-/, "")}.jpg` : `/api/thumb/${it.id}`, it.cov, it.fallback] : [it.cov, it.fallback, `/api/thumb/${it.id}`])).filter(Boolean) as string[];
  const [i, setI] = useState(0);
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="shrink-0 overflow-hidden rounded-xl bg-snow" style={{ width: 56, height: 56 }}>{i < srcs.length && <img src={srcs[i]} alt="" width={56} height={56} loading="lazy" referrerPolicy="no-referrer" onError={() => setI(i + 1)} style={{ width: 56, height: 56, objectFit: "cover" }} />}</span>;
}
/** Real picture of a slide file: the first of its opening pages that has real content (a title page is mostly white), drawn once and kept on the device. */
function SlideCover({ id, onFail }: { id: string; onFail: () => void }) {
  const [src, setSrc] = useState<string | null>(() => { try { return typeof window === "undefined" ? null : localStorage.getItem(`cov2:${id}`); } catch { return null; } });
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (src || !box.current) return;
    let dead = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      (async () => {
        try {
          const doc = await openPdf(id); let best: { url: string; v: number } | null = null;
          for (let n = 1; n <= Math.min(5, doc.numPages); n++) {
            const p = await doc.getPage(n); const base = p.getViewport({ scale: 1 }); const vp = p.getViewport({ scale: 360 / base.width });
            const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height; const cx = c.getContext("2d")!;
            await p.render({ canvas: c, canvasContext: cx, viewport: vp }).promise;
            const d = cx.getImageData(0, 0, c.width, c.height).data; let m = 0, m2 = 0, k = 0;
            for (let i = 0; i < d.length; i += 64) { const g = (d[i] + d[i + 1] + d[i + 2]) / 3, sat = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); const v = sat + (g < 235 ? 40 : 0); m += v; m2 += v * v; k++; }
            const mean = m / k, vari = m2 / k - mean * mean;
            const url = c.toDataURL("image/jpeg", 0.75);
            if (!best || vari > best.v) best = { url, v: vari };
            if (vari > 900) break;
          }
          doc.destroy();
          if (!best) throw new Error("none");
          try { localStorage.setItem(`cov2:${id}`, best.url); } catch { /* ignore */ }
          if (!dead) setSrc(best.url);
        } catch { if (!dead) onFail(); }
      })();
    }, { rootMargin: "300px" });
    io.observe(box.current);
    return () => { dead = true; io.disconnect(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, src]);
  // eslint-disable-next-line @next/next/no-img-element
  return <span ref={box} className="absolute inset-0 block">{src ? <img src={src} alt="" /> : <span className="lib-tile-ph" aria-hidden />}</span>;
}
const ArtCtx = createContext<string>("");
const ModCtx = createContext<string>("");
/** Written-note packs in physiology and biochemistry use the same designed tile as the lesson cards: subject colour, the topic faint behind, the lesson picture in front. */
function NoteTile({ it }: { it: LibItem; name?: string }) {
  // One colour only: the lesson picture's own background fills the whole tile (a blown-up, softened copy of the same picture sits behind it), so there is no second colour showing around the picture.
  return (<span aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", display: "block", background: "#fff" }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={it.fallback} alt="" decoding="async" style={{ position: "absolute", inset: "-12%", width: "124%", height: "124%", objectFit: "cover", filter: "blur(14px) saturate(1.05)" }} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={it.fallback} alt="" decoding="async" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
  </span>);
}
const designed = (code: string, it: LibItem) => it.kind === "slides" && !it.x && it.id.startsWith("own-") && !!it.fallback && /^(PHS|BCH)/.test(code);
/** Subject-colour tile: the topic written big and faint behind, the subject picture in the centre (same look as the Clinical Level tile). */
function Watermark({ title, label }: { title: string; label: string }) {
  const art = useContext(ArtCtx);
  const w = title.replace(/\(.*?\)/g, "").split(/[:,\-–]/)[0].trim().split(/\s+/).filter((x) => x.length > 2 && !/^(and|the|of|in|to|for|with)$/i.test(x)).map((x) => x.toUpperCase());
  const lines = w.length <= 1 ? [w[0] ?? label.toUpperCase()] : [w[0], w.slice(1, 3).join(" ")];
  const svg = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='130' viewBox='0 0 200 130' preserveAspectRatio='none'><g fill='white' fill-opacity='.26' font-family='Arial Black,Impact,Arial,sans-serif' font-weight='900' text-anchor='middle' letter-spacing='-2'>${lines.map((t, k) => `<text x='100' y='${lines.length === 1 ? 82 : 62 + k * 60}' font-size='${lines.length === 1 ? 70 : 60}' textLength='186' lengthAdjust='spacingAndGlyphs'>${t.slice(0, 14).replace(/[<>&']/g, "")}</text>`).join("")}</g></svg>`);
  return (<span aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden", display: "block", background: `url("data:image/svg+xml,${svg}") center/100% 100% no-repeat, var(--t, #3B4A66)` }}>
    {art && /\/media\/bt-/.test(art) && <img src={art} alt="" decoding="async" className={duo(art, title + label)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
    {art && !/\/media\/bt-/.test(art) && <span style={{ position: "absolute", left: "50%", top: "50%", width: "78%", height: "86%", transform: "translate(-50%,-50%)", display: "grid", placeItems: "center" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={art} alt="" decoding="async" style={{ width: "100%", height: "100%", objectFit: "contain", filter: "drop-shadow(0 4px 6px rgba(0,0,0,.28))" }} /></span>}
  </span>);
}
/** Pages taken from a textbook show that textbook's own cover, exactly as the Textbooks tab does, so a learner knows at once which book they come from. */
function ExtractBook({ it }: { it: LibItem }) {
  const [own, setOwn] = useState(true);
  const name = it.n || it.title; const bc = bookCover(name);
  // eslint-disable-next-line @next/next/no-img-element
  if (bc) return <img src={bc} alt="" decoding="async" style={{ objectPosition: "top" }} />;
  // eslint-disable-next-line @next/next/no-img-element
  return own ? <img src={`/covers/${it.id}.jpg`} alt="" decoding="async" loading="lazy" onError={() => setOwn(false)} style={{ objectPosition: "top" }} /> : <PdfCover id={it.id} fallback={<BookCover it={{ ...it, title: name }} />} />;
}
/** The item whose picture fronts a dropdown: never a textbook extract, whose cover belongs inside the dropdown. */
function headItem(list: LibItem[]): LibItem {
  const o = list.find((i) => !(i.kind === "slides" && i.x));
  if (o) return o;
  const f = list[0]; const art = list.find((i) => i.art)?.art;
  return art ? { ...f, x: undefined, cov: undefined, fallback: art } : f;
}
function TopicCover({ it, name }: { it: LibItem; name?: string }) {
  const nm = name || it.topic || it.title;
  const [bad, setBad] = useState(0);
  const [own, setOwn] = useState(true);
  const [cv, setCv] = useState(true);
  const mc = useContext(ModCtx);
  // eslint-disable-next-line @next/next/no-img-element
  if (it.tile && it.kind !== "textbook" && !(it.kind === "slides" && it.x)) return <img src={it.tile} alt="" decoding="async" />;
  if (it.kind === "slides" && it.x) return <ExtractBook it={it} />;
  if (designed(mc, it)) return <NoteTile it={it} name={it.title} />;
  if (it.kind === "slides" && it.cov && cv && !/\/media\/mod-/.test(it.cov)) { // eslint-disable-next-line @next/next/no-img-element
    return <img src={it.cov} alt="" decoding="async" className={duo(it.cov, it.id + it.title)} onError={() => setCv(false)} />; }
  // The lesson's own picture is a small file served from the app, so it shows at once; drawing a page of the file is only the fallback.
  if (it.kind === "textbook" && bookCover(it.title)) { // eslint-disable-next-line @next/next/no-img-element
    return <img src={bookCover(it.title)} alt="" decoding="async" style={{ objectPosition: "top" }} />; }
  if (it.kind === "textbook") { // eslint-disable-next-line @next/next/no-img-element
    return own ? <img src={`/covers/${it.id}.jpg`} alt="" decoding="async" loading="lazy" onError={() => setOwn(false)} style={{ objectPosition: "top" }} /> : <span className="lib-thumb book" style={{ overflow: "hidden", display: "block", width: "100%", height: "100%" }}><PdfCover id={it.id} fallback={<BookCover it={it} />} /></span>; }
  if (it.kind === "video") { const yt = `https://i.ytimg.com/vi/${it.id}/mqdefault.jpg`; // eslint-disable-next-line @next/next/no-img-element
    return bad ? <Watermark title={nm} label="Video" /> : <img src={yt} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(1)} />; }
  if (bad) { // eslint-disable-next-line @next/next/no-img-element
    return bad === 1 ? <img src={`/api/thumb/${it.id}`} alt="" loading="lazy" onError={() => setBad(2)} /> : <Watermark title={nm} label="Slides" />; }
  // Never draw a page on the phone or show a loading box: a slide file with no stored cover shows the lesson's own picture, which is a small file kept by the browser.
  if (it.fallback && own && !/\/media\/mod-/.test(it.fallback)) { // eslint-disable-next-line @next/next/no-img-element
    return <img src={it.fallback} alt="" decoding="async" className={duo(it.fallback, it.id + it.title)} onError={() => setOwn(false)} />; }
  return <Watermark title={nm} label="Slides" />;
}
function Ring({ pct }: { pct: number }) {
  return <span className="lib-ring" style={{ ["--p" as string]: pct }} role="img" aria-label={`${pct} percent done`}><span>{pct}%</span></span>;
}
const CLIN = "1sh9I1BJHdGMv9B0dSc1Fm4hDUpYhj2sq";
function TextbookThumb({ it }: { it: LibItem }) {
  const [own, setOwn] = useState(true);
  if (/^https:\/\//.test(it.id)) return (<span className="lib-thumb book" style={{ overflow: "hidden" }}><span className="book-cover"><span><b>Open textbook</b><i>Free to read</i></span><s /></span></span>);
  if (it.id === CLIN) return (<span className="lib-thumb book" style={{ overflow: "hidden" }}><span className="book-cover"><span><b>Clinical Anatomy</b><i>Applied anatomy for students and junior doctors</i></span><s /></span></span>);
  const bc = bookCover(it.title);
  if (bc) return (<span className="lib-thumb book" style={{ overflow: "hidden" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={bc} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /></span>);
  return (<span className="lib-thumb book" style={{ overflow: "hidden" }}>{own /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={`/covers/${it.id}.jpg`} alt="" loading="lazy" onError={() => setOwn(false)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <PdfCover id={it.id} fallback={<BookCover it={it} />} />}</span>);
}
function Thumb({ it }: { it: LibItem }) {
  const mc = useContext(ModCtx);
  if (it.kind === "textbook") return <TextbookThumb it={it} />;
  // eslint-disable-next-line @next/next/no-img-element
  if (it.tile && !(it.kind === "slides" && it.x)) return <span className="lib-thumb slides" style={{ overflow: "hidden" }}><img src={it.tile} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>;
  if (designed(mc, it)) return (<span className="lib-thumb slides" style={{ overflow: "hidden", position: "relative", display: "block" }}><NoteTile it={it} name={it.title} /></span>);
  const first = it.kind === "video" ? `https://i.ytimg.com/vi/${it.id}/mqdefault.jpg` : `https://drive.google.com/thumbnail?id=${it.id}&sz=w400`;
  const srcs = [first];
  const [i, setI] = useState(0);
  if (it.kind === "slides" && it.x) return (<span className="lib-thumb slides" style={{ overflow: "hidden" }}><ExtractBook it={it} /></span>);
  if (it.kind === "slides" && it.id.startsWith("own-auto-") && it.fallback) return (<span className="lib-thumb slides" style={{ overflow: "hidden", position: "relative", display: "block" }}><NoteTile it={it} name={it.title} /></span>);
  if (it.kind === "slides" && it.id.startsWith("own-auto-")) { const m = mc.slice(0, 3); const bg = m === "ANA" ? "linear-gradient(135deg,#B58CF0,#8C5CD9)" : m === "PHS" ? "linear-gradient(135deg,#FFC2A8,#F6A88C)" : m === "BCH" ? "linear-gradient(135deg,#4FC3F7,#1CB0F6)" : "linear-gradient(135deg,#FFD84D,#FFC800)"; return (<span className="lib-thumb slides" style={{ overflow: "hidden", display: "grid", placeItems: "center", padding: 6, textAlign: "center", background: bg, color: "#fff", fontWeight: 900, fontSize: 12, lineHeight: 1.15 }}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6" /></svg></span>); }
  if (it.kind === "slides" && it.id.startsWith("own-")) return (<span className="lib-thumb slides" style={{ overflow: "hidden" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={it.id.startsWith("own-auto-") ? `/api/thumb/${it.id}` : `/own/${it.id.replace(/^own-/, "")}.jpg`} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /></span>);
  if (it.kind === "slides") return (<span className="lib-thumb slides" style={{ overflow: "hidden" }}><PdfCover id={it.id} fallback={<span className="lib-thumb-ph" style={{ width: "100%", height: "100%", display: "block" }} />} /></span>);
  return (<span className={`lib-thumb ${it.kind}`}>
    {i < srcs.length && /* eslint-disable-next-line @next/next/no-img-element */ <img src={srcs[i]} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setI(i + 1)} />}
  </span>);
}

export function LibraryView({ items: all, code, title = "", diagrams = [], done: doneProp = [] }: { items: LibItem[]; code: string; title?: string; diagrams?: DiagramGroup[]; done?: string[] }) {
  // Ticks: tap the circle on a card when you have watched, read or finished it. Videos tick themselves when they end.
  // Ticks are also kept on this device, so they survive leaving the page even before the server copy comes back.
  const lk = `xs-libdone:${code}`;
  const readLocal = (): Record<string, number> => { try { return JSON.parse(localStorage.getItem(lk) ?? "{}"); } catch { return {}; } };
  const merge = (srv: string[]) => { const l = readLocal(); const n = new Set(srv); for (const [k, v] of Object.entries(l)) { if (v) n.add(k); else n.delete(k); } return n; };
  const [done, setDone] = useState<Set<string>>(() => new Set(doneProp));
  useEffect(() => { setDone(merge(doneProp)); const f = () => setDone(merge(doneProp)); window.addEventListener("focus", f); document.addEventListener("visibilitychange", f); return () => { window.removeEventListener("focus", f); document.removeEventListener("visibilitychange", f); }; // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneProp]);
  const flip = (k: string) => { const on = !done.has(k); try { localStorage.setItem(lk, JSON.stringify({ ...readLocal(), [k]: on ? 1 : 0 })); } catch { /* ignore */ } setDone((d) => { const n = new Set(d); if (on) n.add(k); else n.delete(k); return n; }); void setLibraryDoneAction(k, code, on).then((r) => { if (r.error) setDone((d) => { const n = new Set(d); if (on) n.delete(k); else n.add(k); return n; }); }); };
  // Textbook pages that a book turned out not to have are left out from then on.
  const [miss, setMiss] = useState<Set<string>>(new Set());
  useEffect(() => { const m = new Set<string>(); for (const i of all) if (i.x) { try { if (localStorage.getItem(`xs-miss:${i.id}:${i.x}`)) m.add(i.key); } catch { /* ignore */ } } setMiss(m); }, [all]);
  const items = useMemo(() => all.filter((i) => !miss.has(i.key)), [all, miss]);
  const [tab, setTab] = useState<"slides" | "textbook" | "video" | "diagrams">("slides");
  useEffect(() => { void saveLibraryTotalAction(code, items.filter((i) => i.kind !== "textbook" && !i.x).length); }, [code, items.length]);
  // How much of each video has been watched on this device: it fills as the video plays and ticks itself at the end.
  const [frac, setFrac] = useState<Record<string, number>>({});
  useEffect(() => { const read = () => { const m: Record<string, number> = {}; for (const i of all) if (i.kind === "video") { try { const v = Number(localStorage.getItem(`vfrac:${i.id}`)); if (v > 0) m[i.key] = Math.min(1, v); } catch { /* ignore */ } } setFrac(m); }; read(); window.addEventListener("focus", read); document.addEventListener("visibilitychange", read); return () => { window.removeEventListener("focus", read); document.removeEventListener("visibilitychange", read); }; }, [all]);
  const share = (i: LibItem) => done.has(i.key) ? 1 : i.kind === "video" ? (frac[i.key] ?? 0) : 0;
  const tickable = (i: LibItem) => i.kind !== "textbook";
  const pctOf = (list: LibItem[]) => list.length ? Math.round((list.reduce((a, i) => a + share(i), 0) / list.length) * 100) : 0;
  const [q, setQ] = useState("");
  const [hide, setHide] = useState(false);
  const last = useRef(0); const acc = useRef(0); const focused = useRef(false); const inputRef = useRef<HTMLInputElement>(null);
  // The tabs and search bar slide away when you read down and come back as soon as you pull up. Small moves are summed so a slow drag still counts.
  useEffect(() => {
    const onScroll = () => {
      const y = Math.max(0, window.scrollY); const d = y - last.current; last.current = y;
      if (y < 100 || focused.current) { acc.current = 0; setHide(false); return; }
      if (Math.sign(d) !== Math.sign(acc.current)) acc.current = 0;
      acc.current += d;
      if (acc.current > 24) setHide(true); else if (acc.current < -8) setHide(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const counts = useMemo(() => ({ slides: items.filter((i) => i.kind === "slides").length, textbook: items.filter((i) => i.kind === "textbook").length, video: items.filter((i) => i.kind === "video").length, diagrams: diagrams.reduce((n, g) => n + g.cards.length + (g.img ?? 0) + (g.text ?? 0), 0) }), [items, diagrams]);
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const starts = (text: string, w: string) => text.split(/[^a-z0-9]+/).some((t) => t.startsWith(w));
    const base = items.filter((i) => i.kind === tab);
    if (!words.length) return [...base].sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title));
    const scored: { i: LibItem; s: number }[] = [];
    for (const i of base) {
      const t = i.title.toLowerCase(), tp = i.topic.toLowerCase(), ex = `${i.blurb ?? ""} ${i.channel ?? ""} ${(i.pages ?? []).map((p) => p.label).join(" ")}`.toLowerCase();
      let total = 0; let ok = true;
      for (const w of words) {
        let sc = 0;
        if (starts(t, w)) sc = t.startsWith(w) ? 100 : 80; else if (t.includes(w)) sc = 50;
        else if (starts(tp, w)) sc = 30; else if (starts(ex, w)) sc = 20;
        if (!sc) { ok = false; break; }
        total += sc;
      }
      if (ok) scored.push({ i, s: total });
    }
    return scored.sort((a, b) => b.s - a.s || a.i.sort - b.i.sort || a.i.title.localeCompare(b.i.title)).map((x) => x.i);
  }, [items, tab, q]);
  const groups = useMemo(() => {
    const g: { head: string; list: LibItem[]; min: number }[] = [];
    if (q.trim()) return shown.length ? [{ head: `${shown.length} result${shown.length === 1 ? "" : "s"}`, list: shown, min: 0 }] : g;
    const by = new Map<string, { head: string; list: LibItem[]; min: number }>();
    for (const i of shown) { const x = by.get(i.topic) ?? { head: i.topic, list: [], min: i.sort }; x.list.push(i); x.min = Math.min(x.min, i.sort); by.set(i.topic, x); }
    const trank = (t: string) => /past question|revision|mcq|mock|steeplechase/i.test(t) ? 2 : 0; // map order first; past questions last
    const all = [...by.values()].sort((a, b) => trank(a.head) - trank(b.head) || a.min - b.min);
    const rank = (t: string) => /intro|overview|^human anatomy|start here/i.test(t) ? 0 : /clinical|revision|question|mcq|mock|steeplechase|past /i.test(t) ? 2 : 1;
    // Videos follow the curated order (sort). The keyword level only breaks ties, because words like "intro" also appear in later topics such as staining.
    const vlevel = (t: string) => /intro|overview|basics?|what is|terminology|general|fundamental|start here|orientation/i.test(t) ? 0 : /bones?|osteology|skeleton|surface anatomy|muscles?|joints?|compartment/i.test(t) ? 1 : /nerves?|plexus|arter|vein|vessel|lymph|supply|innervation|blood/i.test(t) ? 2 : /clinical|injur|fracture|palsy|syndrome|dislocation|lesion|case|approach/i.test(t) ? 3 : /revision|review|mcq|quiz|mock|recap|summary|high.?yield|past /i.test(t) ? 4 : 1.5;
    if (tab === "video") for (const x of all) x.list.sort((a, b) => a.sort - b.sort || vlevel(a.title) - vlevel(b.title) || a.title.localeCompare(b.title));
    else if (tab === "textbook" && code.startsWith("BCH")) for (const x of all) x.list.sort((a, b) => a.sort - b.sort);
    else if (tab !== "textbook") for (const x of all) x.list.sort((a, b) => Number(!!a.x) - Number(!!b.x) || rank(a.title) - rank(b.title) || a.sort - b.sort || a.title.localeCompare(b.title));
    // Never leave a dropdown with fewer than three (videos, slides, notes, textbooks). Neighbouring topics (already in learning order) are joined until each holds three or more.
    if (tab !== "diagrams") {
      const out: { head: string; list: LibItem[]; min: number; heads: string[] }[] = [];
      let cur: { head: string; list: LibItem[]; min: number; heads: string[] } | null = null;
      const learn = all.filter((x) => trank(x.head) === 0), past = all.filter((x) => trank(x.head) === 2);
      for (const x of learn) {
        if (!cur) cur = { ...x, heads: [x.head] }; else { cur.list.push(...x.list); cur.heads.push(x.head); cur.min = Math.min(cur.min, x.min); }
        if (cur.list.length >= 3) { out.push(cur); cur = null; }
      }
      if (cur) { if (out.length) { const last = out[out.length - 1]; last.list.push(...cur.list); last.heads.push(...cur.heads); } else out.push(cur); }
      for (const x of past) out.push({ ...x, heads: [x.head] });
      return out.map((x) => ({ head: x.heads.length === 1 ? x.heads[0] : x.heads.length === 2 ? `${x.heads[0]} and ${x.heads[1]}` : `${x.heads[0]} to ${x.heads[x.heads.length - 1]}`, list: x.list, min: x.min }));
    }
    return all;
  }, [shown, q, tab]);
  // Hand the video player the exact order shown on screen, so Next and Previous follow the library.
  useEffect(() => { if (tab !== "video") return; try { sessionStorage.setItem("vorder", JSON.stringify(groups.flatMap((g) => g.list.map((i) => i.id)))); } catch {} }, [groups, tab]);
  const [openTopic, setOpenTopic] = useState<string | null>(null);
  const [flt, setFlt] = useState<"all" | "progress" | "done">("all");
  const topicPct = (g: { list: LibItem[] }) => { const t = g.list.filter(tickable); return t.length ? pctOf(t) : -1; };
  // Remember tab, open dropdown and scroll position, so coming back from a file lands where the learner left.
  const sk = `lib:${code}`; const restored = useRef(false);
  useEffect(() => {
    try {
      const v = JSON.parse(sessionStorage.getItem(sk) ?? "null");
      if (v) { if (v.tab) setTab(v.tab); if (v.open !== undefined) setOpenTopic(v.open); if (v.y) [60, 250, 600].forEach((t) => setTimeout(() => window.scrollTo(0, v.y), t)); }
    } catch {}
    restored.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (restored.current) try { sessionStorage.setItem(sk, JSON.stringify({ tab, open: openTopic, y: window.scrollY })); } catch {} }, [tab, openTopic, sk]);
  useEffect(() => { const f = () => { try { const v = JSON.parse(sessionStorage.getItem(sk) ?? "{}"); sessionStorage.setItem(sk, JSON.stringify({ ...v, y: window.scrollY })); } catch {} }; window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, [sk]);
  const gridY = useRef(0);
  const openT = (h: string) => { gridY.current = window.scrollY; try { const v = JSON.parse(sessionStorage.getItem(sk) ?? "{}"); sessionStorage.setItem(sk, JSON.stringify({ ...v, gy: gridY.current })); } catch {} setOpenTopic(h); window.scrollTo(0, 0); };
  const closeT = () => { let y = gridY.current; if (!y) try { y = JSON.parse(sessionStorage.getItem(sk) ?? "{}").gy ?? 0; } catch {} setOpenTopic(null); [30, 120, 300].forEach((t) => setTimeout(() => window.scrollTo(0, y), t)); };
  const accordion = (tab === "video" || tab === "slides") && !q.trim();
  const bookMode = tab === "textbook" && !q.trim();
  const allList = items.filter((i) => i.kind !== "textbook" && tickable(i)); const modPct = pctOf(allList); const modDone = allList.filter((i) => share(i) >= 1).length;
  return (<ModCtx.Provider value={code}><ArtCtx.Provider value={moduleCover(code, subjectOfCode(code))}><div className="themed space-y-4" style={themeFor(subjectOfCode(code))}><DuoFilters />
    <header className="lib-top">
      <div className="min-w-0 flex-1"><Link href="/library" className="text-sm font-black text-info">← Libraries</Link><h1 className="text-2xl font-black truncate">{code} library</h1>{title && <p className="text-sm font-semibold text-muted truncate">{title}</p>}</div>
      <ProgressRing pct={modPct} done={modDone} total={allList.length} code={code} />
      <PracticeButton label={code} blitzHref={`/blitz/${encodeURIComponent(code)}`} flashHref={`/flashcards?m=${encodeURIComponent(code)}`} />
    </header>
    <div className={`lib-sticky ${hide ? "away" : ""}`}>
      <div className="lib-tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}<span>{counts[k]}</span></button>)}</div>
      <div className="relative">
        <input ref={inputRef} className="input lib-slim !pr-12 w-full" type="text" inputMode="search" enterKeyHint="search" autoComplete="off" placeholder={tab === "diagrams" ? "Search cards" : tab === "video" ? "Search videos" : tab === "textbook" ? "Search textbooks" : "Search slides"} value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => { focused.current = true; }} onBlur={() => { focused.current = false; }} aria-label="Search the library" />
        {q && <button type="button" aria-label="Clear search" onClick={() => { setQ(""); inputRef.current?.focus(); }} className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/10 flex items-center justify-center text-ink"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5 5 19" /></svg></button>}
      </div>
    </div>
    {tab === "diagrams" ? <CardsTab groups={diagrams} q={q} code={code} items={items} /> : <>
    {groups.length === 0 && <p className="text-center text-muted font-bold py-8">Nothing matches. Try another word.</p>}
    {bookMode && (() => {
      const all0 = groups.flatMap((g) => g.list); const PQ = /^Past questions:\s*/i;
      const pq = all0.filter((b) => PQ.test(b.title));
      // All the past-question books sit behind one tile, so the shelf stays short.
      if (openTopic === "past-questions" && pq.length) return (<section className="space-y-3">
        <div className="flex items-center gap-2"><button type="button" aria-label="Back to all textbooks" onClick={() => setOpenTopic(null)} className="shrink-0 h-10 w-10 rounded-full border-2 border-line bg-paper grid place-items-center text-ink"><span aria-hidden className="set-chev" style={{ rotate: "135deg", marginLeft: 3 }} /></button><span className="min-w-0 flex-1 font-black leading-tight text-lg">Past questions</span></div>
        <ul className="space-y-3">{pq.map((b) => (<li key={b.key}><a href={href(b, code)} className="lib-card"><Thumb it={b} /><span className="min-w-0 flex-1"><span className="block font-black">{b.title.replace(PQ, "")}</span>{b.blurb && <span className="block text-xs font-semibold text-muted mt-0.5">{b.blurb}</span>}</span></a></li>))}</ul>
      </section>);
      const books = pq.length ? [...all0.filter((b) => !PQ.test(b.title)), { ...pq[0], key: "past-questions", title: "Past questions", blurb: `${pq.length} question book${pq.length === 1 ? "" : "s"}`, pages: [{ label: "", page: 0 }] }] : all0;
      const cur = books.find((b) => b.key === openTopic && b.key !== "past-questions");
      if (cur) return (<section className="space-y-3">
        <div className="flex items-center gap-2"><button type="button" aria-label="Back to all textbooks" onClick={() => setOpenTopic(null)} className="shrink-0 h-10 w-10 rounded-full border-2 border-line bg-paper grid place-items-center text-ink"><span aria-hidden className="set-chev" style={{ rotate: "135deg", marginLeft: 3 }} /></button><span className="min-w-0 flex-1 font-black leading-tight text-lg">{cur.title}</span></div>
        <a href={href(cur, code)} {...(/^https:\/\//.test(cur.id) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="lib-card"><Thumb it={cur} /><span className="min-w-0 flex-1"><span className="block font-black">Open the book</span>{cur.blurb && <span className="block text-xs font-semibold text-muted mt-0.5">{cur.blurb}</span>}</span></a>
        <h3 className="text-sm font-black text-muted uppercase tracking-wide">Pages to study</h3>
        <ul className="rounded-2xl border-2 border-line bg-paper divide-y divide-line">{(cur.pages ?? []).map((pg) => <li key={pg.label + pg.page}><a className="flex justify-between gap-3 px-3 py-3 font-bold text-sm" href={href(cur, code, pg.page)}><span>{pg.label}</span><span className="text-info whitespace-nowrap">p. {pg.page}</span></a></li>)}</ul>
      </section>);
      return (<ul className="lib-grid">{books.map((b, bi) => { const inner = (<><span className="lib-item-cov lib-tile-cov lib-tile-book"><Thumb it={b} /></span><span className="lib-tile-tx"><span className="block font-black lib-tile-name">{b.title}</span><span className="block text-xs font-semibold text-muted">{b.key === "past-questions" ? b.blurb : b.pages && b.pages.length ? `${b.pages.length} study section${b.pages.length === 1 ? "" : "s"}` : b.blurb ?? "Open to read"}</span></span></>); const st = { borderTop: `5px solid ${LABELS[bi % LABELS.length]}` };
        return (<li key={b.key}>{b.pages && b.pages.length ? <button type="button" onClick={() => setOpenTopic(b.key)} className="lib-tile w-full text-left" style={st}>{inner}</button> : <a href={href(b, code)} {...(/^https:\/\//.test(b.id) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="lib-tile" style={st}>{inner}</a>}</li>); })}</ul>);
    })()}
    {accordion && !groups.some((g) => g.head === openTopic) && (() => {
      const stats = groups.map((g, gi) => ({ g, gi, p: topicPct(g) }));
      const cont = stats.filter((x) => x.p > 0 && x.p < 100).slice(0, 4);
      const vis = stats.filter((x) => flt === "all" || (flt === "progress" ? x.p > 0 && x.p < 100 : x.p === 100));
      return (<>
        {flt === "all" && cont.length > 0 && <section className="space-y-2" aria-label="Continue where you left off"><h2 className="text-base font-black">Continue</h2><div className="lib-cont">{cont.map(({ g, p }) => (
          <button key={g.head} type="button" onClick={() => openT(g.head)} className="lib-card items-center lib-cont-item text-left">
            <span className="shrink-0 overflow-hidden rounded-xl bg-snow" style={{ width: 56, height: 56 }}><span className="lib-mini"><TopicCover it={headItem(g.list)} name={g.head} /></span></span>
            <span className="min-w-0 flex-1"><span className="block font-black leading-tight truncate">{g.head}</span><span className="mt-1.5 flex items-center gap-2"><span className="flex-1 h-2 rounded-full bg-line overflow-hidden"><span className="block h-full rounded-full" style={{ width: `${p}%`, background: "var(--color-ok)" }} /></span><span className="text-xs font-black tabular-nums text-muted">{p}%</span></span></span>
          </button>))}</div></section>}
        {groups.length > 4 && <div className="lib-chips" role="group" aria-label="Filter topics">{([["all", "All"], ["progress", "In progress"], ["done", "Done"]] as const).map(([k, l]) => <button key={k} type="button" className="lib-chip" aria-pressed={flt === k} onClick={() => setFlt(k)}>{l}</button>)}</div>}
        {vis.length === 0 && <p className="card text-center font-bold text-muted">{flt === "done" ? "Nothing finished yet." : "Nothing in progress yet. Open a topic to get started."}</p>}
        <ul className="lib-grid">{vis.map(({ g, gi, p }) => (
          <li key={g.head}><button type="button" onClick={() => openT(g.head)} className="lib-tile w-full text-left" style={{ borderTop: `5px solid ${LABELS[gi % LABELS.length]}` }}>
            <span className="lib-item-cov lib-tile-cov"><TopicCover it={headItem(g.list)} name={g.head} />{p >= 0 && <Ring pct={p} />}</span>
            <span className="lib-tile-tx"><span className="block font-black lib-tile-name">{g.head}</span><span className="block text-xs font-semibold text-muted">{(() => { const t = g.list.filter(tickable); return t.length ? `${t.filter((x) => done.has(x.key)).length} of ${t.length} ${tab === "video" ? "watched" : "read"}` : `${g.list.length} to browse`; })()}</span></span>
          </button></li>))}</ul>
      </>);
    })()}
    {groups.filter((g) => !bookMode && (!accordion || g.head === openTopic)).map((g, gi) => { const tone = TONES[gi % TONES.length]; const open = !accordion || openTopic === g.head; return (<section key={g.head} className="space-y-2">
      {accordion ? <div className="flex items-center gap-2">
        <button type="button" aria-label="Back to all topics" onClick={closeT} className="shrink-0 h-10 w-10 rounded-full border-2 border-line bg-paper grid place-items-center text-ink"><span aria-hidden className="set-chev" style={{ rotate: "135deg", marginLeft: 3 }} /></button>
        <span className="min-w-0 flex-1"><span className="block font-black leading-tight text-lg">{g.head}</span><span className="block text-xs font-semibold text-muted">{(() => { const t = g.list.filter(tickable); return t.length ? `${t.filter((x) => done.has(x.key)).length} of ${t.length} ${tab === "video" ? "watched" : "read"}` : `${g.list.length} to browse`; })()}</span></span>
      </div> : <h2 className="lib-head">{g.head}</h2>}
      {open && <div className="grid gap-2 sm:grid-cols-2">{g.list.map((i, ii) => (
        <div key={i.key} className="lib-card !block">
          <div className="flex items-center gap-2">
          <a href={href(i, code)} {...(/^https:\/\//.test(i.id) ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="flex gap-3 items-center flex-1 min-w-0">
            {accordion && <span className="h-7 w-7 shrink-0 rounded-full text-white text-xs font-black flex items-center justify-center" style={{ background: tone }}>{ii + 1}</span>}
            <Thumb it={i} />
            <span className="min-w-0 flex-1"><span className="block font-black leading-snug text-sm">{i.title}</span>
              {(i.blurb || i.channel) && <span className="block text-xs font-semibold text-muted leading-snug mt-0.5 line-clamp-2">{i.blurb ?? i.channel}</span>}
              <span className="block text-xs font-black text-info mt-1">Open →</span></span>
          </a>
          {tickable(i) && (() => { const f = share(i); const isDone = done.has(i.key); const part = !isDone && f > 0.01; return (<button type="button" aria-pressed={isDone} aria-label={isDone ? `Mark ${i.kind === "video" ? "unwatched" : "unread"}: ${i.title}` : `Mark ${i.kind === "video" ? "watched" : "read"}: ${i.title}${part ? `, ${Math.round(f * 100)} percent watched` : ""}`} onClick={() => flip(i.key)} className="shrink-0 h-10 w-10 rounded-full grid place-items-center relative transition-colors" style={isDone ? { background: "var(--color-ok)", color: "#fff" } : { background: part ? `conic-gradient(var(--color-ok) ${Math.round(f * 360)}deg, var(--color-line) 0)` : "var(--color-line)", color: "var(--color-muted)" }}>
            {!isDone && <span className="absolute inset-[3px] rounded-full bg-paper grid place-items-center">{part ? <span className="text-[10px] font-black text-ink tabular-nums">{Math.round(f * 100)}</span> : <Icon name="check" size={18} />}</span>}
            {isDone && <Icon name="check" size={20} />}</button>); })()}
          </div>
          {i.pages && i.pages.length > 0 && <details className="mt-2"><summary className="text-xs font-black cursor-pointer text-muted">Pages to study ({i.pages.length})</summary>
            <ul className="mt-1 text-xs divide-y divide-line">{i.pages.map((p) => <li key={p.label + p.page}><a className="flex justify-between gap-3 py-1.5 font-bold" href={href(i, code, p.page)}><span>{p.label}</span><span className="text-info whitespace-nowrap">p. {p.page}</span></a></li>)}</ul></details>}
        </div>))}</div>}</section>); })}
  </>}</div></ArtCtx.Provider></ModCtx.Provider>);
}


/** Cards tab: diagram cards and every flashcard of the module, grouped by lesson, filtered by mixed, with images or without. */
/** Cover for a lesson's cards: a real page of that lesson's slides, else the lesson's video thumbnail, else its first card picture. */
function CardsCover({ g, items }: { g: DiagramGroup; items: LibItem[] }) {
  const it = items.find((i) => i.kind === "slides" && !i.x && i.topic === g.lesson) ?? items.find((i) => i.kind === "video" && i.topic === g.lesson);
  const [bad, setBad] = useState(false);
  // eslint-disable-next-line @next/next/no-img-element
  if (g.thumb && !/\/media\/mod-/.test(g.thumb) && !bad) return <img src={g.thumb} alt="" decoding="async" className={duo(g.thumb, g.lessonId ?? g.lesson)} onError={() => setBad(true)} />;
  if (it && ((it.cov && !/\/media\/mod-/.test(it.cov)) || (it.fallback && !/\/media\/mod-/.test(it.fallback)) || it.kind === "video")) return <TopicCover it={it} name={g.lesson} />;
  return <Watermark title={g.lesson} label="Cards" />;
}
function CardsTab({ groups, q, code, items }: { groups: DiagramGroup[]; q: string; code: string; items: LibItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, Card[]>>({});
  const [busy, setBusy] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem(`xs-cards-recent:${code}`) ?? "[]")); } catch { /* ignore */ } }, [code]);
  const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const n = (g: DiagramGroup) => g.cards.length + (g.img ?? 0) + (g.text ?? 0);
  const list = groups.filter((g) => n(g) > 0 && (!words.length || words.every((w) => g.lesson.toLowerCase().includes(w))));
  const toggle = async (g: DiagramGroup) => {
    const k = g.lessonId ?? g.lesson;
    if (open === k) { setOpen(null); return; }
    setOpen(k);
    try { const rk = `xs-cards-recent:${code}`; const r: string[] = JSON.parse(localStorage.getItem(rk) ?? "[]"); localStorage.setItem(rk, JSON.stringify([k, ...r.filter((x) => x !== k)].slice(0, 6))); setRecent([k, ...recent.filter((x) => x !== k)].slice(0, 6)); } catch { /* ignore */ }
    if (g.lessonId && !cache[g.lessonId]) { setBusy(true); const c = await libraryFlashAction(g.lessonId); setCache((m) => ({ ...m, [g.lessonId!]: c as Card[] })); setBusy(false); }
  };
  return (<div className="space-y-3">
    {list.length === 0 && <p className="text-center text-muted font-bold py-8">No cards match. Try another word or card type.</p>}
    {(() => {
      const cur = list.find((g) => (g.lessonId ?? g.lesson) === open);
      if (cur) {
        const k = cur.lessonId ?? cur.lesson; const gi = list.indexOf(cur); const tone = TONES[gi % TONES.length];
        const fl = (cur.lessonId ? cache[cur.lessonId] : undefined);
        return (<section className="space-y-3">
          <div className="flex items-center gap-2"><button type="button" aria-label="Back to all lessons" onClick={() => setOpen(null)} className="shrink-0 h-10 w-10 rounded-full border-2 border-line bg-paper grid place-items-center text-ink"><span aria-hidden className="set-chev" style={{ rotate: "135deg", marginLeft: 3 }} /></button><span className="min-w-0 flex-1"><span className="block font-black leading-tight text-lg">{cur.lesson}</span><span className="block text-xs font-semibold text-muted">{n(cur)} card{n(cur) === 1 ? "" : "s"}</span></span></div>
          {busy && !fl && <p className="text-center text-sm font-bold text-muted py-4">Loading cards</p>}
          {(fl || !cur.lessonId) && <MixDeck key={`m-${k}`} diagrams={cur.cards} cards={fl ?? []} tone={tone} />}
        </section>);
      }
      const keyOf = (g: DiagramGroup) => g.lessonId ?? g.lesson;
      const cont = recent.map((r) => list.find((g) => keyOf(g) === r)).filter((g): g is DiagramGroup => !!g).slice(0, 4);
      return (<>
        {cont.length > 0 && !words.length && <section className="space-y-2" aria-label="Continue where you left off"><h2 className="text-base font-black">Continue</h2><div className="lib-cont">{cont.map((g) => (
          <button key={keyOf(g)} type="button" onClick={() => toggle(g)} className="lib-card items-center lib-cont-item text-left">
            <span className="shrink-0 overflow-hidden rounded-xl bg-snow" style={{ width: 56, height: 56 }}><span className="lib-mini"><CardsCover g={g} items={items} /></span></span>
            <span className="min-w-0 flex-1"><span className="block font-black leading-tight truncate">{g.lesson}</span><span className="block text-xs font-semibold text-muted">{n(g)} cards</span></span>
          </button>))}</div></section>}
        <ul className="lib-grid">{list.map((g, gi) => (
          <li key={keyOf(g)}><button type="button" onClick={() => toggle(g)} className="lib-tile w-full text-left" style={{ borderTop: `5px solid ${LABELS[gi % LABELS.length]}` }}>
            <span className="lib-item-cov lib-tile-cov"><CardsCover g={g} items={items} /><span className="lib-count">{n(g)}</span></span>
            <span className="lib-tile-tx"><span className="block font-black lib-tile-name">{g.lesson}</span><span className="block text-xs font-semibold text-muted">{n(g)} card{n(g) === 1 ? "" : "s"}</span></span>
          </button></li>))}</ul>
      </>);
    })()}
  </div>);
}
