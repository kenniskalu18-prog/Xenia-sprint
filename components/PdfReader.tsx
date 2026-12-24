"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { StudySound } from "@/components/StudySound";
import { PdfQuizSheet } from "@/components/PdfQuizSheet";
import { createPortal } from "react-dom";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { openPdfFull, openPdf, type Prog } from "@/lib/pdf";

type Toc = { title: string; dest: any; depth: number };

/** When the reader (or anything on the page) last scrolled; page-height corrections wait until this is quiet. */
let lastScroll = 0;
/** Pages are drawn one after another, never together. */
let drawQueue: Promise<void> = Promise.resolve();
if (typeof document !== "undefined") { const t = () => { lastScroll = Date.now(); }; document.addEventListener("scroll", t, { passive: true, capture: true }); document.addEventListener("touchmove", t, { passive: true, capture: true }); }

/** Finds the photographic parts of a rendered page (many mid-tones, real variation) and copies them to a second canvas that dark mode leaves untouched. */
function keepPhotos(src: HTMLCanvasElement, dst: HTMLCanvasElement) {
  const W = src.width, H = src.height; dst.width = W; dst.height = H;
  const g = dst.getContext("2d"); const sg = src.getContext("2d", { willReadFrequently: true }); if (!g || !sg || W < 40 || H < 40) return;
  g.clearRect(0, 0, W, H);
  const T = 14, cols = Math.ceil(W / T), rows = Math.ceil(H / T); let data: Uint8ClampedArray;
  try { data = sg.getImageData(0, 0, W, H).data; } catch { return; }
  const f = new Uint8Array(cols * rows);
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    let n = 0, mid = 0, sum = 0, sq = 0;
    for (let y = ty * T; y < Math.min(H, ty * T + T); y += 2) for (let x = tx * T; x < Math.min(W, tx * T + T); x += 2) {
      const i = (y * W + x) * 4; const l = 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]; n++; sum += l; sq += l * l; if (l > 35 && l < 220) mid++;
    }
    const m = sum / n, sd = Math.sqrt(Math.max(0, sq / n - m * m));
    f[ty * cols + tx] = n && mid / n > 0.55 && sd > 16 ? 1 : 0;
  }
  const g2 = new Uint8Array(f.length);
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    let c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const x = tx + dx, y = ty + dy; if (x >= 0 && y >= 0 && x < cols && y < rows) c += f[y * cols + x]; }
    g2[ty * cols + tx] = f[ty * cols + tx] ? (c >= 2 ? 1 : 0) : (c >= 6 ? 1 : 0);
  }
  for (let ty = 0; ty < rows; ty++) { let tx = 0; while (tx < cols) { if (!g2[ty * cols + tx]) { tx++; continue; } let e = tx; while (e < cols && g2[ty * cols + e]) e++; g.drawImage(src, tx * T, ty * T, (e - tx) * T, T, tx * T, ty * T, (e - tx) * T, T); tx = e; } }
}

const Pg = memo(function Pg({ doc, n, width, eager, center, asp }: { doc: any; n: number; width: number; eager?: boolean; center?: boolean; asp: number }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const ov = useRef<HTMLCanvasElement>(null);
  const [seen, setSeen] = useState(false);
  const on = !!eager || seen;
  const hc: Record<string, number> = (doc.__h ||= {});
  const [h, setH0] = useState<number | null>(() => hc[`${n}-${width}`] ?? null);
  // A page whose real height differs from the estimate must not push the page you are reading: when one above the view changes size, scroll by the same amount.
  // Writing scrollTop while a finger or its momentum is moving the page makes iOS drop the momentum (the scroll "breaks"), so a correction waits until scrolling has stopped. The page keeps its old height meanwhile; it is above the view, so nobody sees it.
  const setH = (v: number) => {
    const old = hc[`${n}-${width}`] ?? box.current?.offsetHeight ?? v; hc[`${n}-${width}`] = v;
    const apply = () => {
      const sc = box.current?.closest("[data-scroller]") as HTMLElement | null;
      if (sc && box.current && !center && Math.abs(v - old) > 1 && box.current.getBoundingClientRect().top < sc.getBoundingClientRect().top - 2) sc.scrollTop += v - old;
      setH0(v);
    };
    const defer = () => { if (!box.current) return; if (Date.now() - lastScroll < 180) setTimeout(defer, 120); else apply(); };
    if (!center && Math.abs(v - old) > 1 && Date.now() - lastScroll < 180) defer(); else apply();
  };
  // Measure a page's real shape well before it is drawn, so its box already has the right height when it arrives.
  useEffect(() => {
    if (center || !box.current || hc[`${n}-${width}`]) return;
    const root = box.current.closest("[data-scroller]") as HTMLElement | null;
    let done = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || done) return; done = true; io.disconnect();
      doc.getPage(n).then((p: any) => { const b = p.getViewport({ scale: 1 }); const hh = Math.round((width * b.height) / b.width); if (!hc[`${n}-${width}`]) setH(hh); }).catch(() => {});
    }, { root, rootMargin: "4000px 0px" });
    io.observe(box.current); return () => io.disconnect();
  }, [center, doc, n, width]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (center || !box.current) return;
    // Watch against the reader's own scroll area, so pages near the view are drawn before they arrive.
    const root = box.current.closest("[data-scroller]") as HTMLElement | null;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { root, rootMargin: "1000px 0px" });
    io.observe(box.current); return () => io.disconnect();
  }, [center]);
  useEffect(() => {
    const c = cv.current; if (!c) return;
    if (!on) { c.width = 1; c.height = 1; return; }
    let dead = false; let task: any;
    (async () => {
      // Drawing a heavy page blocks the phone's main thread, which is what makes a swipe stutter. So pages are drawn one at a time, and only while the finger is not moving the page (the page you are on is drawn at once).
      if (!eager) { while (!dead && Date.now() - lastScroll < 140) await new Promise((r) => setTimeout(r, 90)); }
      const turn = drawQueue; let release: () => void = () => {}; drawQueue = new Promise<void>((r) => { release = r; }); await turn;
      if (dead) { release(); return; }
      try {
      const p = await doc.getPage(n); if (dead) return;
      const base = p.getViewport({ scale: 1 }); let dpr = Math.min(window.devicePixelRatio || 1, 2);
      // Mid-range Android phones silently drop part of a very large canvas (a page that looks cut in half), so keep the pixel count modest.
      const MAXPX = 2_200_000; const wantPx = (width / base.width) * dpr * base.width * (width / base.width) * dpr * base.height; if (wantPx > MAXPX) dpr = Math.max(1, dpr * Math.sqrt(MAXPX / wantPx));
      const vp = p.getViewport({ scale: (width / base.width) * dpr });
      c.width = vp.width; c.height = vp.height; c.style.width = "100%"; c.style.height = "auto"; setH(vp.height / dpr);
      task = p.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp });
      try { await task.promise; } catch { /* cancelled */ }
      } finally { release(); }
    })();
    return () => { dead = true; try { task?.cancel(); } catch { /* ignore */ } };
  }, [on, doc, n, width, eager]);
  return (<div ref={box} id={`pg-${n}`} className="pdf-pg" style={{ width, height: h ?? width / asp, overflowAnchor: "none", overflow: "hidden", contain: "strict", background: "#fff", margin: center ? "auto" : "0 auto 10px", boxShadow: "0 1px 6px rgba(0,0,0,.18)", position: "relative" }}><canvas ref={cv} style={{ display: "block", width: "100%", height: "auto", maxWidth: "100%" }} /><canvas ref={ov} className="pdf-keep" aria-hidden style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none" }} /></div>);
});


/**
 * The real size of the screen the reader can use. Some Android browsers keep reporting the old (portrait) window size for a moment, or for good,
 * after the phone is turned. This takes the largest of the window and the visual viewport, swaps width and height when the screen says it is
 * sideways but the numbers say upright, and keeps checking for a few seconds after every change.
 */
function useScreen() {
  const read = () => {
    if (typeof window === "undefined") return { w: 360, h: 640 };
    const vv = window.visualViewport;
    let w = Math.round(Math.max(window.innerWidth, vv?.width ?? 0)), h = Math.round(Math.max(window.innerHeight, vv?.height ?? 0));
    const t = window.screen?.orientation?.type ?? "";
    if (t.startsWith("landscape") && w < h) [w, h] = [h, w]; else if (t.startsWith("portrait") && w > h) [w, h] = [h, w];
    return { w, h };
  };
  const [vp, setVp] = useState(read);
  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    const set = () => { const n = read(); setVp((o) => (o.w === n.w && o.h === n.h ? o : n)); };
    const burst = () => { timers.forEach(clearTimeout); timers = [0, 60, 150, 300, 600, 1000, 1600, 2500, 4000].map((ms) => setTimeout(set, ms)); };
    set(); burst();
    window.addEventListener("resize", burst); window.addEventListener("orientationchange", burst); window.visualViewport?.addEventListener("resize", burst); window.screen?.orientation?.addEventListener?.("change", burst);
    return () => { timers.forEach(clearTimeout); window.removeEventListener("resize", burst); window.removeEventListener("orientationchange", burst); window.visualViewport?.removeEventListener("resize", burst); window.screen?.orientation?.removeEventListener?.("change", burst); };
  }, []);
  return vp;
}
const Ic = ({ d, ...r }: { d: string } & React.SVGProps<SVGSVGElement>) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...r}><path d={d} /></svg>;
const IB = ({ label, onClick, disabled, on, d, dark }: { label: string; onClick: () => void; disabled?: boolean; on?: boolean; d: string; dark?: boolean }) => (
  <button type="button" aria-label={label} title={label} onClick={(e) => { e.stopPropagation(); onClick(); }} disabled={disabled}
    className={`h-10 w-10 shrink-0 rounded-full flex items-center justify-center active:scale-95 transition disabled:opacity-35 ${on ? "bg-[#7c3aed] text-white" : dark ? "bg-paper/15 text-white" : "bg-paper border-2 border-line text-ink"}`}><Ic d={d} /></button>);
const D = {
  scroll: "M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4", page: "M7 3h8l4 4v14H7zM15 3v4h4",
  minus: "M5 12h14", plus: "M12 5v14M5 12h14", list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", close: "M6 6l12 12M18 6 6 18", rotate: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5", prev: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7",
};
/** Finds the pages of a book that are about the given words: first from its bookmarks, then from its text. */
const GENERIC = new Set("system systems control controls component components regulation regulate body concept concepts introduction overview function functions basic basics general type types role roles patient patients disease diseases clinical level levels part parts process processes mechanism mechanisms the and of in to for with from its their".split(" "));
export async function findPages(d: any, words: string[], on: (p: number) => void): Promise<number[] | null> {
  const all = words.map((w) => w.toLowerCase().trim()).filter(Boolean);
  // Generic words ("system", "control", "body") appear in every chapter; searching for them is what sent a homeostasis section to the nervous system. Search by the specific words only.
  const spec = all.filter((w) => !GENERIC.has(w)); const ws = spec.length ? spec : all; const n = d.numPages;
  const need = Math.max(1, Math.ceil(ws.length * 0.6));
  try {
    const o = await d.getOutline();
    if (o?.length) {
      const flat: { t: string; depth: number; page: number }[] = [];
      const walk = async (a: any[], depth: number) => { for (const x of a) { let page = -1; try { const dest = typeof x.dest === "string" ? await d.getDestination(x.dest) : x.dest; if (dest) page = (await d.getPageIndex(dest[0])) + 1; } catch { /* skip */ } flat.push({ t: String(x.title).toLowerCase(), depth, page }); if (x.items?.length) await walk(x.items, depth + 1); } };
      await walk(o, 0);
      const hits = flat.map((e, i) => ({ e, i })).filter(({ e }) => e.page > 0 && ws.filter((w) => e.t.includes(w)).length >= need);
      if (hits.length) {
        const best = Math.min(...hits.map((h) => h.e.depth)); const set = new Set<number>();
        for (const { e, i } of hits.filter((h) => h.e.depth <= best + 1)) {
          let end = Math.min(n, e.page + 25); for (let j = i + 1; j < flat.length; j++) { if (flat[j].page > 0 && flat[j].depth <= e.depth) { end = Math.max(e.page, Math.min(end, flat[j].page - (flat[j].page > e.page ? 1 : 0))); break; } }
          for (let p = e.page; p <= end && set.size < 70; p++) set.add(p);
        }
        if (set.size) return [...set].sort((x, y) => x - y);
      }
    }
  } catch { /* use the text */ }
  const cnt: number[][] = []; const df = new Array(ws.length).fill(0); let chars = 0;
  for (let i = 1; i <= n; i++) {
    const row = new Array(ws.length).fill(0);
    try { const pg = await d.getPage(i); const tc = await pg.getTextContent(); const t = (tc.items as any[]).map((x) => x.str).join(" ").toLowerCase(); chars += t.length; ws.forEach((w, wi) => { let k = -1, c = 0; while ((k = t.indexOf(w, k + 1)) >= 0) c++; row[wi] = c; if (c) df[wi]++; }); } catch { /* skip */ }
    cnt[i] = row;
    if (i === 24 && chars < 200) return null; // pictures only: nothing to search
    if (i % 8 === 0) { on(i / n); await new Promise((r) => setTimeout(r, 0)); }
  }
  // A word found on few pages says more about a page than one found everywhere; a page must carry most of the section's specific words.
  const wt = df.map((x) => Math.log((n + 1) / (1 + x)));
  const sc: number[] = new Array(n + 2).fill(0);
  for (let i = 1; i <= n; i++) { let hit = 0, v = 0; cnt[i].forEach((c, wi) => { if (c) { hit++; v += wt[wi] * (1 + Math.log(c)); } }); sc[i] = hit >= need ? v : 0; }
  const skipFront = Math.round(n * 0.03), skipBack = Math.round(n * 0.04);
  let peak = 0; for (let i = skipFront + 1; i <= n - skipBack; i++) if (sc[i] > peak) peak = sc[i];
  if (peak <= 0) return null;
  const t = peak * 0.35; const pick: number[] = [];
  for (let i = skipFront + 1; i <= n - skipBack; i++) if (sc[i] >= t) pick.push(i);
  const out = new Set<number>(); for (let k = 0; k < pick.length; k++) { out.add(pick[k]); if (k + 1 < pick.length && pick[k + 1] - pick[k] <= 2) for (let p = pick[k]; p <= pick[k + 1]; p++) out.add(p); }
  let list = [...out].sort((a, b) => a - b); if (list.length > 40) list = list.sort((a, b) => sc[b] - sc[a]).slice(0, 40).sort((a, b) => a - b);
  return list.length ? list : null;
}
export function PdfReader({ id, start, hidden, label, fallback, extract }: { id: string; start?: number; hidden: number[]; label: string; fallback: React.ReactNode; extract?: { words: string[]; name: string; pages?: [number, number] } }) {
  const [range, setRange] = useState<number[] | null>(null);
  const [pagesOpen, setPagesOpen] = useState(false); const [pf, setPf] = useState(""), [pt, setPt] = useState("");
  const [missing, setMissing] = useState(false);
  const [scan, setScan] = useState<number | null>(null);
  const [doc, setDoc] = useState<any>(null);
  const [err, setErr] = useState(false);
  const [prog, setProg] = useState<Prog | null>(null);
  const t0 = useRef(Date.now()); const lastMove = useRef(Date.now());
  const [now, setNow] = useState(0);
  const [begin] = useState<number | undefined>(() => start ?? (typeof window !== "undefined" ? Number(localStorage.getItem(`xs-pg:${id}${extract ? ":x" + extract.words[0] : ""}`)) || undefined : undefined));
  const ready = useRef(false);
  const [mode, setMode] = useState<"page" | "scroll">("scroll");
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  // A flick to the next file in full screen opens that file in full screen too.
  useEffect(() => { try { if (sessionStorage.getItem("xs-full") === "1") { sessionStorage.removeItem("xs-full"); setFull(true); } } catch { /* none */ } }, []);
  const [toc, setToc] = useState<Toc[] | null>(null);
  const [showToc, setShowToc] = useState(false);
  const [tq, setTq] = useState("");
  const [titles, setTitles] = useState<Record<number, string>>({});
  const [cur, setCur] = useState(0); // index into vis
  const [box, setBox] = useState({ w: 340, h: 600 });
  const [, setTick] = useState(0);
  useEffect(() => { const f = () => { setTick((t) => t + 1); setTimeout(() => setTick((t) => t + 1), 250); setTimeout(() => setTick((t) => t + 1), 700); }; window.addEventListener("resize", f); window.addEventListener("orientationchange", f); return () => { window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); }; }, []);
  const [asp, setAsp] = useState(1.5);
  const [rot, setRot] = useState(false);
  const vp = useScreen();
  // A phone already held sideways needs no turning: drop the forced rotation so the page is never cut off.
  useEffect(() => { const f = () => { if (window.innerWidth > window.innerHeight) setRot(false); }; window.addEventListener("resize", f); window.addEventListener("orientationchange", f); return () => { window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); }; }, []);
  const [show, setShow] = useState(true);
  const hideT = useRef<any>(null);
  const [pill, setPill] = useState(false);
  const pillT = useRef<any>(null);
  const first = useRef(true);
  const wrap = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const hid = useMemo(() => new Set(hidden), [hidden]);
  const vis = useMemo(() => (doc ? Array.from({ length: doc.numPages }, (_, i) => i + 1).filter((n) => !hid.has(n) && (!range || range.includes(n))) : []), [doc, hid, range]);

  useEffect(() => { let dead = false; /* A textbook extract reads a few pages of a huge book: stream just those pages instead of downloading the whole book first (that is what made Harper hang). */ (extract ? openPdf(id, (p) => { lastMove.current = Date.now(); if (!dead) setProg(p); }) : openPdfFull(id, (p) => { lastMove.current = Date.now(); if (!dead) setProg(p); })).then(async (d) => {
      if (extract && d) {
        const ck = `xs-ext3:${id}:${extract.words.join(",")}`; let r: number[] | null = null;
        if (extract.pages && extract.pages[1] >= extract.pages[0] && extract.pages[1] <= d.numPages) r = Array.from({ length: extract.pages[1] - extract.pages[0] + 1 }, (_, i) => extract.pages![0] + i);
        else try { r = JSON.parse(localStorage.getItem(ck) ?? "null"); } catch { /* none */ }
        if (!r) { r = await findPages(d, extract.words, (p) => { if (!dead) setScan(p); }); if (r) try { localStorage.setItem(ck, JSON.stringify(r)); } catch { /* full */ } }
        if (!dead) { if (r) setRange(r); else { setMissing(true); try { localStorage.setItem(`xs-miss:${id}:${extract.words.join(",")}`, "1"); } catch { /* full */ } } }
      }
      if (!dead) setDoc(d);
    }).catch(() => { if (!dead) setErr(true); }); return () => { dead = true; }; }, [id]);
  // Tick for the loading bar, and give up if nothing has arrived for a while.
  useEffect(() => { if (doc || err) return; const t = setInterval(() => { setNow(Date.now()); if (Date.now() - lastMove.current > 40000) setErr(true); }, 500); return () => clearInterval(t); }, [doc, err]);
  useEffect(() => {
    if (!doc) return;
    doc.getOutline().then((o: any[] | null) => {
      const out: Toc[] = []; const walk = (a: any[], d: number) => a.forEach((x) => { out.push({ title: x.title, dest: x.dest, depth: d }); if (x.items?.length) walk(x.items, d + 1); });
      if (o) walk(o, 0); setToc(out);
    }).catch(() => setToc([]));
  }, [doc]);
  useEffect(() => { if (vis.length && begin) { const i = vis.findIndex((n) => n >= begin); if (i >= 0) setCur(i); } }, [vis, begin]);
  // Remember the page, so the file reopens where the learner stopped.
  useEffect(() => { if (ready.current && vis[cur]) try { localStorage.setItem(`xs-pg:${id}${extract ? ":x" + extract.words[0] : ""}`, String(vis[cur])); } catch { /* ignore */ } }, [cur, vis, id, extract]);
  useEffect(() => { if (!doc) return; doc.getPage(1).then((p: any) => { const v = p.getViewport({ scale: 1 }); setAsp(v.width / v.height); }).catch(() => {}); }, [doc]);
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const f = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    f(); const ro = new ResizeObserver(f); ro.observe(el); const t = setTimeout(f, 80);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [full, doc, rot]);

  // A new screen size (turning the phone) must never leave the pages scrolled sideways, cut off at the left.
  useEffect(() => { const sc = scroller.current; if (sc && zoom <= 1.02) { const t = [0, 120, 400].map((ms) => setTimeout(() => { if (scroller.current) scroller.current.scrollLeft = 0; }, ms)); return () => t.forEach(clearTimeout); } }, [vp.w, vp.h, full, rot]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback((i: number) => { const k = Math.max(0, Math.min(vis.length - 1, i)); setCur(k); if (mode === "scroll") { const el = document.getElementById(`pg-${vis[k]}`); const sc = scroller.current; if (el && sc) sc.scrollTo({ top: Math.max(0, el.offsetTop - (full ? 0 : 8)) }); } else scroller.current?.scrollTo({ top: 0, left: 0 }); }, [vis, mode, full]);
  // The page number shows briefly whenever the page changes, then goes away.
  useEffect(() => { if (first.current) { first.current = false; return; } setPill(true); clearTimeout(pillT.current); pillT.current = setTimeout(() => setPill(false), 1800); }, [cur]);
  useEffect(() => { if (doc && mode === "page") ready.current = true; }, [doc, mode]);
  // Changing mode, full screen or rotation rebuilds the reading area; put the reader back on the page it was on.
  const curRef = useRef(cur); curRef.current = cur;
  useEffect(() => { if (!doc) return; const ts = [60, 250, 700].map((t) => setTimeout(() => go(curRef.current), t)); return () => ts.forEach(clearTimeout); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full, mode, rot, doc]);
  // Open a slide at the page it was linked to (scroll mode).
  const started = useRef(false);
  useEffect(() => { if (started.current || !doc || !vis.length || mode !== "scroll") return; started.current = true; const i = begin ? vis.findIndex((n) => n >= begin) : -1; if (i >= 0) { setTimeout(() => go(i), 200); setTimeout(() => { ready.current = true; }, 900); } else ready.current = true; }, [doc, vis, begin, mode, go]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (mode !== "page") return; if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") go(cur + 1); if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") go(cur - 1); if (e.key === "Escape") setFull(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [cur, go, mode]);
  // Track the page in view while scrolling.
  useEffect(() => {
    if (mode !== "scroll" || !scroller.current) return;
    const el = scroller.current;
    // The page may scroll inside the reader (full screen) or with the whole window (inline), so listen to both and measure against what is visible.
    // Throttled to one measurement per frame, and it starts from the page already in view, so a 700-page book does not measure every page on every scroll event.
    let raf = 0, last = 0;
    const run = () => {
      raf = 0; const top = Math.max(el.getBoundingClientRect().top, 0);
      const at = (i: number) => { const e = document.getElementById(`pg-${vis[i]}`); return e ? e.getBoundingClientRect().bottom - top : null; };
      let i = Math.min(last, vis.length - 1); if (i < 0) return;
      let b = at(i);
      while (i > 0 && (b === null || b > 120)) { const p = at(i - 1); if (p !== null && p <= 120) break; i--; b = p; }
      while (i < vis.length - 1 && b !== null && b <= 120) { i++; b = at(i); }
      last = i; setCur((c) => (c === i ? c : i));
    };
    const f = () => { if (!raf) raf = requestAnimationFrame(run); };
    document.addEventListener("scroll", f, { passive: true, capture: true }); window.addEventListener("resize", f); f();
    return () => { document.removeEventListener("scroll", f, true); window.removeEventListener("resize", f); if (raf) cancelAnimationFrame(raf); };
  }, [mode, vis]);

  // Show the page pill on every scroll or swipe, anywhere on the screen, and hide it 1.2 s after movement stops.
  useEffect(() => {
    const show = () => { setPill(true); clearTimeout(pillT.current); pillT.current = setTimeout(() => setPill(false), 1200); };
    document.addEventListener("scroll", show, true); document.addEventListener("touchmove", show, { passive: true, capture: true }); document.addEventListener("wheel", show, { passive: true, capture: true });
    return () => { document.removeEventListener("scroll", show, true); document.removeEventListener("touchmove", show, true); document.removeEventListener("wheel", show, true); clearTimeout(pillT.current); };
  }, []);
  // No built-in contents? Read each page's own heading (its largest text) so the list says what every page covers.
  useEffect(() => {
    if (!showToc || !doc || !toc || toc.length > 0) return;
    let dead = false;
    (async () => {
      const todo = vis.filter((p) => titles[p] === undefined);
      for (let i = 0; i < todo.length && !dead; i += 6) {
        const part = await Promise.all(todo.slice(i, i + 6).map(async (p) => {
          try {
            const pg = await doc.getPage(p); const tc = await pg.getTextContent();
            const its = (tc.items as any[]).filter((x) => x.str && x.str.trim() && !/^(kennis|study notes by kennis)$/i.test(x.str.trim()) && !/^\d+ \/ \d+$/.test(x.str.trim()) && !/^ANA \d+[ab]? ·/.test(x.str.trim()));
            if (!its.length) return [p, ""] as const;
            const mx = Math.max(...its.map((x) => x.height || 0));
            let t = its.filter((x) => (x.height || 0) >= mx - 0.5).map((x) => x.str.trim()).join(" ");
            if (t.length < 4) t = its.slice(0, 8).map((x) => x.str.trim()).join(" ");
            t = t.replace(/\s+/g, " ");
            return [p, t.length > 80 ? t.slice(0, 78).trimEnd() + "…" : t] as const;
          } catch { return [p, ""] as const; }
        }));
        if (!dead) setTitles((o) => { const n = { ...o }; for (const [p, t] of part) n[p] = t; return n; });
      }
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showToc, doc, toc, vis]);
  async function jump(t: Toc) {
    try { let d = t.dest; if (typeof d === "string") d = await doc.getDestination(d); if (!d) return; const idx = typeof d[0] === "object" ? await doc.getPageIndex(d[0]) : d[0]; const i = vis.findIndex((n) => n >= idx + 1); if (i >= 0) { setShowToc(false); setTimeout(() => go(i), 50); } } catch { /* ignore */ }
  }
  // Full screen is a page-level overlay (portalled to <body> so no parent transform can trap it).
  useEffect(() => { if (!full) return; const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, [full]);
  // Phones turned sideways: the page would be squeezed into a narrow column and cut off, so the reader takes the whole screen instead.
  const autoFull = useRef(false); const userOff = useRef(false);
  useEffect(() => {
    const f = () => {
      const land = window.innerWidth > window.innerHeight && window.innerHeight <= 560;
      if (!land) userOff.current = false;
      if (land && !full && !userOff.current) { autoFull.current = true; setRot(false); setFull(true); }
      else if (!land && full && autoFull.current) { autoFull.current = false; setRot(false); setFull(false); }
    };
    f(); window.addEventListener("resize", f); window.addEventListener("orientationchange", f);
    return () => { window.removeEventListener("resize", f); window.removeEventListener("orientationchange", f); };
  }, [full]);
  // Android Chrome can really turn the screen: ask for browser full screen and lock it to landscape. Where that is refused (iPhone), the page is turned by CSS instead.
  const locked = useRef(false);
  const lockLandscape = async () => {
    try {
      const el = wrap.current ?? document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) await el.requestFullscreen({ navigationUI: "hide" });
      await (screen.orientation as unknown as { lock: (o: string) => Promise<void> }).lock("landscape");
      locked.current = true; return true;
    } catch { return false; }
  };
  // Follow the phone's own auto-rotate: never leave an old orientation lock on while a book or slides are open.
  useEffect(() => { try { (screen.orientation as unknown as { unlock?: () => void })?.unlock?.(); } catch { /* not supported */ } }, [full]);
  const unlockLandscape = () => { if (!locked.current && !document.fullscreenElement) return; try { (screen.orientation as unknown as { unlock?: () => void }).unlock?.(); } catch { /* ignore */ } locked.current = false; if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); };
  useEffect(() => () => { try { (screen.orientation as unknown as { unlock?: () => void }).unlock?.(); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); } catch { /* ignore */ } }, []);
  useEffect(() => { const f = () => { if (!document.fullscreenElement && (locked.current || full)) { locked.current = false; try { (screen.orientation as unknown as { unlock?: () => void }).unlock?.(); } catch { /* ignore */ } userOff.current = true; setRot(false); setFull(false); } }; document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, [full]);
  function toggleFull() {
    if (full) { userOff.current = true; unlockLandscape(); setRot(false); setFull(false); return; }
    // Full screen keeps whatever way the phone is held (no forced landscape); the phone's auto-rotate does the turning. The Rotate button is the only manual turn.
    setRot(false); peek(); setFull(true);
    try { const el = wrap.current ?? document.documentElement; if (!document.fullscreenElement && el.requestFullscreen) void el.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); } catch { /* not supported */ }
  }
  // Pinch to zoom: the page follows the fingers with a CSS transform, and is sharpened once on release.
  const content = useRef<HTMLDivElement>(null);
  const pinch = useRef<{ d: number; z: number; fx: number; fy: number; mx: number; my: number; s: number } | null>(null); const sx = useRef<number | null>(null);
  // A CSS-rotated box scrolls along the wrong axes under a finger, so when the reader is turned sideways the drag is mapped by hand: screen right = down the pages, screen down = back along a zoomed page.
  const drag = useRef<{ x: number; y: number; t: number; vx: number; vy: number } | null>(null); const fling = useRef(0);
  const turned = rot && full && mode === "scroll";
  // When the reader is turned sideways by CSS, the fingers are on screen coordinates but the page lives in the turned box's own: x runs down the screen, y runs leftwards.
  const toL = (x: number, y: number): [number, number] => (rot && full ? [y, window.innerWidth - x] : [x, y]);
  const rectL = (r: DOMRect) => (rot && full ? { left: r.top, top: window.innerWidth - r.right } : { left: r.left, top: r.top });
  const dist = (t: React.TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const onTS = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && content.current && scroller.current) {
      const [mx, my] = toL((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
      const r = rectL(content.current.getBoundingClientRect());
      pinch.current = { d: dist(e.touches), z: zoom, fx: mx - r.left, fy: my - r.top, mx, my, s: 1 };
      content.current.style.transformOrigin = `${pinch.current.fx}px ${pinch.current.fy}px`; content.current.style.willChange = "transform"; sx.current = null;
    } else if (!pinch.current) {
      sx.current = rot && full ? e.touches[0].clientY : e.touches[0].clientX;
      cancelAnimationFrame(fling.current);
      if (turned) drag.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), vx: 0, vy: 0 };
    }
  };
  const onTM = (e: React.TouchEvent) => {
    const d = drag.current, sc0 = scroller.current;
    if (d && sc0 && e.touches.length === 1 && !pinch.current) {
      const x = e.touches[0].clientX, y = e.touches[0].clientY, now = Date.now(), dt = Math.max(1, now - d.t);
      const dx = x - d.x, dy = y - d.y;
      sc0.scrollTop += dx; sc0.scrollLeft -= dy;
      d.vx = dx / dt; d.vy = dy / dt; d.x = x; d.y = y; d.t = now; return;
    }
    const p = pinch.current; if (!p || e.touches.length < 2 || !content.current) return;
    const s = Math.max(0.4 / p.z, Math.min(4 / p.z, dist(e.touches) / p.d)); p.s = s; content.current.style.transform = `scale(${s})`;
  };
  const onTE = (e: React.TouchEvent) => {
    const d = drag.current;
    if (d && !pinch.current && e.touches.length === 0) {
      drag.current = null; const sc = scroller.current;
      if (sc && Date.now() - d.t < 80) { let vx = d.vx * 16, vy = d.vy * 16; const step = () => { sc.scrollTop += vx; sc.scrollLeft -= vy; vx *= 0.95; vy *= 0.95; if (Math.abs(vx) > 0.4 || Math.abs(vy) > 0.4) fling.current = requestAnimationFrame(step); }; fling.current = requestAnimationFrame(step); }
      sx.current = null; return;
    }
    const p = pinch.current;
    if (p) {
      if (e.touches.length >= 2) return;
      pinch.current = null; const c = content.current, sc = scroller.current; if (!c || !sc) return;
      c.style.transform = ""; c.style.willChange = "";
      const z = Math.round(p.z * p.s * 100) / 100;
      if (Math.abs(p.s - 1) > 0.02) {
        const ratio = z / p.z; const r = rectL(sc.getBoundingClientRect());
        const wantL = (sc.scrollLeft + (p.mx - r.left)) * ratio - (p.mx - r.left), wantT = (sc.scrollTop + (p.my - r.top)) * ratio - (p.my - r.top);
        setZoom(z); requestAnimationFrame(() => requestAnimationFrame(() => { sc.scrollLeft = wantL; sc.scrollTop = wantT; }));
      }
      return;
    }
    if (mode === "page" && zoom <= 1.05 && sx.current != null && e.changedTouches[0]) { const dx = (rot && full ? e.changedTouches[0].clientY : e.changedTouches[0].clientX) - sx.current; if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1)); }
    sx.current = null;
  };

  const [dk, setDk] = useState(true);   // dark pages: on by default in the dark and black themes
  const [themed, setThemed] = useState(false);
  useEffect(() => { try { const v = localStorage.getItem("xs-pdfdark") !== "0"; setDk(v); document.documentElement.toggleAttribute("data-pdf-orig", !v); setThemed(!!document.documentElement.dataset.theme); } catch {} return () => document.documentElement.removeAttribute("data-pdf-orig"); }, []);
  const [quiz, setQuiz] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  if (err) return <>{fallback}</>;
  if (missing) return <div className="rounded-2xl border-2 border-line bg-snow p-6 text-center space-y-2"><p className="font-black text-lg">These pages are not in {extract?.name ?? "this book"}</p><p className="text-sm text-muted">The book has no section on this topic.</p></div>;
  const pad = full ? 0 : 16;
  // Full screen: trust the real window size, so a turn to landscape never leaves a half-width page.
  const bw = box.w, bh = box.h;   // the real size of the page area, measured, so it can never disagree with what is on screen
  const aw = Math.max(200, bw - pad), ah = Math.max(200, bh - pad);
  const landscape = aw > ah * 1.15 && asp < 0.85;   // a wide screen: fill its width and scroll down, rather than shrinking a tall page into a strip
  // On a laptop a wide slide is shown whole, and a tall notes page is kept to a comfortable reading width.
  const desk = typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches && aw >= 700;
  const width = Math.round((desk ? Math.min(aw, asp > 1 ? ah * asp : 760) : mode === "page" && !landscape ? Math.min(aw, ah * asp) : aw) * zoom);
  const n = vis[cur];
  const peek = () => { setShow(true); clearTimeout(hideT.current); hideT.current = setTimeout(() => setShow(false), 3000); };
  const tools = (dark: boolean) => (<>
    <IB dark={dark} label="More" d="M5 12h.01M12 12h.01M19 12h.01" onClick={() => setMoreOpen(true)} on={moreOpen} />
    <IB dark={dark} label="Quiz me on this" d="M13 2 4 14h7l-1 8 9-12h-7z" onClick={() => setQuiz(true)} disabled={!doc} />
    <IB dark={dark} label="Contents" d={D.list} onClick={() => setShowToc(true)} disabled={!doc} />
    <StudySound className={dark ? "!bg-paper/15 !text-white" : "!bg-paper border-2 border-line !text-ink"} />
  </>);
  const ui = (<div ref={wrap} data-rot={full && rot ? "1" : undefined} className={full ? "fixed z-[70] flex flex-col reader-full" : "flex flex-col"} style={full ? (rot ? { top: 0, left: "100vw", width: "100dvh", height: "100vw", transform: "rotate(90deg)", transformOrigin: "top left" } : { top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%", overflow: "hidden", paddingTop: "env(safe-area-inset-top, 0px)" }) : { height: "calc(100dvh - 12rem)", minHeight: 420 }}>
    {moreOpen && <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/50 sm:items-center" onClick={() => setMoreOpen(false)}>
      <div className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-paper text-ink border-2 border-line p-2" style={{ paddingBottom: "max(.5rem, env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Reading options">
        {([
          { k: "mode", l: mode === "page" ? "Scroll through pages" : "One page at a time", d: mode === "page" ? D.scroll : D.page, on: false, f: () => { const m = mode === "page" ? "scroll" : "page"; setMode(m); if (m === "scroll") setTimeout(() => go(cur), 60); } },
          ...(themed ? [{ k: "dk", l: dk ? "Show original page colours" : "Dark pages", d: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z", on: dk, f: () => { const v = !dk; setDk(v); try { localStorage.setItem("xs-pdfdark", v ? "1" : "0"); } catch {} document.documentElement.toggleAttribute("data-pdf-orig", !v); } }] : []),
          ...(full ? [{ k: "rot", l: rot || locked.current ? "Back to auto-rotate" : "Turn the page sideways", d: D.rotate, on: rot || locked.current, f: () => { if (rot) { setRot(false); return; } if (window.innerWidth > window.innerHeight) { if (locked.current) { unlockLandscape(); } return; } void lockLandscape().then((ok) => { if (!ok) setRot(true); }); } }] : []),
        ]).map((r) => (<button key={r.k} type="button" onClick={() => { r.f(); setMoreOpen(false); }} className="flex w-full items-center gap-3 rounded-2xl px-3 min-h-14 text-left font-black active:bg-snow"><span className="grid size-10 place-items-center rounded-xl bg-snow border-2 border-line text-ink"><Ic d={r.d} /></span><span className="flex-1">{r.l}</span>{r.on && <span className="size-2.5 rounded-full" style={{ background: "var(--color-ok)" }} aria-hidden />}</button>))}
      </div></div>}
    {pagesOpen && doc && createPortal(<div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/50 sm:items-center" onClick={() => setPagesOpen(false)}>
      <div className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-paper text-ink border-2 border-line p-4 space-y-3" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Choose pages">
        <p className="text-lg font-black">Choose pages <span className="text-sm font-bold text-muted">of {doc.numPages}</span></p>
        <div className="flex items-center gap-3"><label className="flex-1 text-xs font-black text-muted">From<input inputMode="numeric" value={pf} onChange={(e) => setPf(e.target.value.replace(/\D/g, "").slice(0, 4))} className="input w-full mt-1 text-lg font-black" /></label><label className="flex-1 text-xs font-black text-muted">To<input inputMode="numeric" value={pt} onChange={(e) => setPt(e.target.value.replace(/\D/g, "").slice(0, 4))} className="input w-full mt-1 text-lg font-black" /></label></div>
        {(() => { const a = Number(pf), b = Number(pt); const ok = a >= 1 && b >= a && b <= doc.numPages; return (<div className="flex gap-2">
          <button type="button" disabled={!ok} onClick={() => { setRange(Array.from({ length: b - a + 1 }, (_, i) => a + i)); setCur(0); setPagesOpen(false); setTimeout(() => go(0), 50); }} className="flex-1 rounded-2xl min-h-12 font-black text-white disabled:opacity-40" style={{ background: "#7c3aed" }}>{ok ? `Show ${b - a + 1} page${b === a ? "" : "s"}` : "Check the numbers"}</button>
          <button type="button" onClick={() => { setRange(null); setCur(0); setPagesOpen(false); }} className="rounded-2xl px-4 min-h-12 font-black border-2 border-line">Whole book</button></div>); })()}
      </div></div>, document.body)}
    {!full && <div className="flex items-center gap-1.5 pb-2.5 overflow-x-auto">{tools(false)}<span className="flex-1" />{extract && range && <span className="shrink-0 rounded-full bg-snow border-2 border-line px-3 py-1 text-xs font-black text-muted">{range.length === 1 ? `Page ${range[0]}` : `Pages ${range[0]} to ${range[range.length - 1]}`}</span>}<IB label="Full screen" d={D.full} onClick={toggleFull} /></div>}
    <div className="relative flex-1 min-h-0">
      <div ref={scroller} data-scroller="1" data-noswipe={mode === "page" || zoom > 1.05 ? "1" : undefined} className={`absolute inset-0 overflow-auto bg-line ${id.startsWith("own-") ? "pdf-own" : ""} ${full ? "" : "rounded-2xl"}`} style={{ overflowAnchor: "none", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", touchAction: turned ? "none" : (mode === "scroll" && zoom <= 1.05 && !full) ? "pan-y" : "pan-x pan-y", padding: full ? 0 : 8, paddingTop: full ? 0 : 8, paddingBottom: full ? "env(safe-area-inset-bottom)" : 8 }} onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE} onClick={() => { if (full) { if (show) setShow(false); else peek(); } }} aria-label={label}>
        {!doc && (() => { const pc = prog && prog.total ? Math.min(99, Math.round((prog.loaded / prog.total) * 100)) : null; const el = Math.max(1, ((now || Date.now()) - t0.current) / 1000); const left = prog && prog.total && prog.loaded > 0 ? Math.max(1, Math.round((el * (prog.total - prog.loaded)) / prog.loaded)) : null; return (<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-10">
          <div className="font-black text-muted">{scan !== null ? `Finding the pages in ${extract?.name ?? "the book"}` : "Opening"}</div>
          <div className="w-full max-w-xs h-3 rounded-full bg-paper border-2 border-line overflow-hidden">{pc != null ? <div className="h-full bg-[#7c3aed] transition-all" style={{ width: `${pc}%` }} /> : <div className="h-full w-1/3 bg-[#7c3aed] rounded-full animate-pulse" />}</div>
          <div className="text-xs font-bold text-muted">{pc != null ? `${pc}%${left != null ? ` · about ${left >= 60 ? `${Math.round(left / 60)} min` : `${left} s`} left` : ""}` : "Getting the file ready"}</div>
        </div>); })()}
        <div ref={content} style={{ width: "max-content", minWidth: "100%", height: mode === "page" ? "100%" : undefined, ...(zoom < 1 && mode === "scroll" ? { display: "flex", flexDirection: "column", alignItems: "center" } : {}) }}>
        {doc && mode === "page" && n && <div style={{ display: "flex", justifyContent: "center", alignItems: landscape ? "flex-start" : "center", minHeight: "100%" }}><Pg key={`${n}-${width}`} doc={doc} n={n} width={width} eager center asp={asp} /></div>}
        {doc && mode === "scroll" && vis.map((p) => <Pg key={`${p}-${width}`} doc={doc} n={p} width={width} asp={asp} eager={Math.abs(p - (n ?? 1)) < 3} />)}
        </div>
      </div>
      {doc && <div className="pointer-events-none fixed left-1/2 -translate-x-1/2 z-[90] rounded-full bg-black/75 text-white text-sm font-black px-4 py-1.5 transition-opacity duration-300 whitespace-nowrap" style={{ bottom: full ? 16 : "calc(env(safe-area-inset-bottom) + 84px)", opacity: pill ? 1 : 0 }}>{extract && vis[cur] ? `Page ${vis[cur]} · ${cur + 1} of ${vis.length}` : `Page ${vis[cur] ?? cur + 1} of ${doc.numPages}`}</div>}
      {doc && mode === "page" && <>
        <button type="button" aria-label="Previous page" disabled={cur <= 0} onClick={(e) => { e.stopPropagation(); go(cur - 1); }} className="absolute left-3 h-11 w-11 rounded-full bg-black/45 text-white flex items-center justify-center active:scale-95 disabled:opacity-30" style={{ bottom: 12 }}><Ic d={D.prev} /></button>
        <button type="button" aria-label="Next page" disabled={cur >= vis.length - 1} onClick={(e) => { e.stopPropagation(); go(cur + 1); }} className="absolute right-3 h-11 w-11 rounded-full bg-black/45 text-white flex items-center justify-center active:scale-95 disabled:opacity-30" style={{ bottom: 12 }}><Ic d={D.next} /></button>
      </>}
      {full && <div className="absolute left-0 right-0 top-0 flex items-center gap-1.5 p-2 transition-opacity overflow-x-auto" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,.7), rgba(0,0,0,0))", paddingTop: 6, ...(rot ? { paddingLeft: "calc(env(safe-area-inset-top, 0px) + 56px)", paddingRight: 30, paddingTop: 14 } : {}), opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none" }} onClick={(e) => e.stopPropagation()}>
        {tools(true)}<span className="flex-1" /><IB dark label="Exit full screen" d={D.close} onClick={toggleFull} />
      </div>}
    </div>
    {showToc && <div className="fixed inset-0 z-[80] bg-black/50 flex items-end sm:items-center justify-center" onClick={() => setShowToc(false)}>
      <div className="bg-paper w-full max-w-md max-h-[75dvh] rounded-t-3xl sm:rounded-3xl p-4 overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center mb-2"><h2 className="text-lg font-black flex-1">Contents</h2><IB label="Close" d={D.close} onClick={() => setShowToc(false)} /></div>
        <input className="input w-full mb-2" type="text" inputMode="search" autoComplete="off" placeholder="Search contents" value={tq} onChange={(e) => setTq(e.target.value)} aria-label="Search contents" />
        {(() => {
          const q = tq.trim().toLowerCase(); const HUES = ["#7C3AED", "#0EA5E9", "#F59E0B", "#10B981", "#EF4444", "#EC4899"];
          if (toc && toc.length > 0) {
            let g = -1; const rows = toc.map((t, i) => { if (t.depth === 0) g++; return { t, i, g: Math.max(0, g) }; }).filter((r) => !q || r.t.title.toLowerCase().includes(q));
            if (!rows.length) return <p className="py-6 text-center font-bold text-muted">Nothing matches</p>;
            return <ul>{rows.map(({ t, i, g }) => { const c = HUES[g % HUES.length]; return <li key={i}><button className={`w-full text-left py-2 border-b border-line text-sm flex items-center gap-2 ${t.depth === 0 ? "font-black" : "font-semibold"}`} style={{ paddingLeft: q ? 0 : t.depth * 14 }} onClick={() => jump(t)}><span className="shrink-0 rounded-full" style={{ background: c, width: t.depth === 0 ? 10 : 7, height: t.depth === 0 ? 10 : 7 }} /><span style={t.depth === 0 ? { color: c } : undefined}>{t.title}</span></button></li>; })}</ul>;
          }
          const rows = vis.map((p, i) => ({ p, i, t: titles[p] })).filter((r) => !q || String(r.i + 1) === q || (r.t ?? "").toLowerCase().includes(q));
          if (!rows.length) return <p className="py-6 text-center font-bold text-muted">{Object.keys(titles).length < vis.length ? "Still reading the pages, try again in a moment" : "Nothing matches"}</p>;
          let last = -1;
          return <ul>{rows.map(({ p, i, t }) => { const gi = Math.floor(i / 10); const head = !q && gi !== last; last = gi; const c = HUES[gi % HUES.length]; return <li key={p}>{head && <div className="mt-2 mb-1 text-[11px] font-black uppercase tracking-wide" style={{ color: c }}>Pages {gi * 10 + 1} to {Math.min(vis.length, gi * 10 + 10)}</div>}<button className={`w-full text-left py-2.5 border-b border-line flex gap-3 items-baseline ${i === cur ? "text-[#7c3aed]" : ""}`} onClick={() => { setShowToc(false); setTimeout(() => go(i), 50); }}><span className="w-8 shrink-0 text-center rounded-lg text-xs font-black text-white py-0.5" style={{ background: c }}>{i + 1}</span><span className="font-bold text-sm leading-snug">{t === undefined ? "…" : t || `Page ${p}`}</span></button></li>; })}</ul>;
        })()}
      </div>
    </div>}
  </div>);
  const sheet = quiz && doc && typeof document !== "undefined" ? <PdfQuizSheet doc={doc as never} pages={vis} cur={cur} label={label} onClose={() => setQuiz(false)} /> : null;
  return <>{full && typeof document !== "undefined" ? createPortal(ui, document.body) : ui}{sheet}</>;
}
