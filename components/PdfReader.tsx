"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { openPdf } from "@/lib/pdf";

type Toc = { title: string; dest: any; depth: number };

function Pg({ doc, n, width, eager }: { doc: any; n: number; width: number; eager?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(!!eager);
  const [h, setH] = useState(Math.round(width * 1.3));
  useEffect(() => {
    if (eager || !box.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "900px" });
    io.observe(box.current); return () => io.disconnect();
  }, [eager]);
  useEffect(() => {
    const c = cv.current; if (!c) return;
    if (!on) { c.width = 1; c.height = 1; return; }
    let dead = false; let task: any;
    (async () => {
      const p = await doc.getPage(n); if (dead) return;
      const base = p.getViewport({ scale: 1 }); const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const vp = p.getViewport({ scale: (width / base.width) * dpr });
      c.width = vp.width; c.height = vp.height; c.style.width = `${width}px`; c.style.height = `${vp.height / dpr}px`; setH(vp.height / dpr);
      task = p.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp });
      try { await task.promise; } catch { /* cancelled */ }
    })();
    return () => { dead = true; try { task?.cancel(); } catch { /* ignore */ } };
  }, [on, doc, n, width]);
  return (<div ref={box} id={`pg-${n}`} style={{ width, minHeight: on ? undefined : h, background: "#fff", margin: "0 auto 10px", boxShadow: "0 1px 6px rgba(0,0,0,.18)" }}><canvas ref={cv} style={{ display: "block" }} /></div>);
}

export function PdfReader({ id, start, hidden, label, fallback }: { id: string; start?: number; hidden: number[]; label: string; fallback: React.ReactNode }) {
  const [doc, setDoc] = useState<any>(null);
  const [err, setErr] = useState(false);
  const [mode, setMode] = useState<"page" | "scroll">("page");
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const [toc, setToc] = useState<Toc[] | null>(null);
  const [showToc, setShowToc] = useState(false);
  const [cur, setCur] = useState(0); // index into vis
  const [w, setW] = useState(340);
  const [errMsg, setErrMsg] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const hid = useMemo(() => new Set(hidden), [hidden]);
  const vis = useMemo(() => (doc ? Array.from({ length: doc.numPages }, (_, i) => i + 1).filter((n) => !hid.has(n)) : []), [doc, hid]);

  useEffect(() => { let dead = false; openPdf(id).then((d) => { if (!dead) setDoc(d); }).catch((e: any) => { if (!dead) { setErrMsg(String(e?.name ?? "") + " " + String(e?.message ?? e).slice(0, 90) + (e?.status ? " " + e.status : "")); setErr(true); } }); return () => { dead = true; }; }, [id]);
  useEffect(() => {
    if (!doc) return;
    doc.getOutline().then((o: any[] | null) => {
      const out: Toc[] = []; const walk = (a: any[], d: number) => a.forEach((x) => { out.push({ title: x.title, dest: x.dest, depth: d }); if (x.items?.length) walk(x.items, d + 1); });
      if (o) walk(o, 0); setToc(out);
    }).catch(() => setToc([]));
  }, [doc]);
  useEffect(() => { if (vis.length && start) { const i = vis.findIndex((n) => n >= start); if (i >= 0) setCur(i); } }, [vis, start]);
  useEffect(() => { const f = () => { const el = scroller.current; if (el) setW(Math.max(240, el.clientWidth - 16)); }; f(); window.addEventListener("resize", f); const t = setTimeout(f, 80); return () => { window.removeEventListener("resize", f); clearTimeout(t); }; }, [full, doc]);

  const go = useCallback((i: number) => { const k = Math.max(0, Math.min(vis.length - 1, i)); setCur(k); if (mode === "scroll") document.getElementById(`pg-${vis[k]}`)?.scrollIntoView({ block: "start" }); else scroller.current?.scrollTo({ top: 0, left: 0 }); }, [vis, mode]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (mode !== "page") return; if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") go(cur + 1); if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") go(cur - 1); if (e.key === "Escape") setFull(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [cur, go, mode]);
  // Track the page in view while scrolling.
  useEffect(() => {
    if (mode !== "scroll" || !scroller.current) return;
    const el = scroller.current;
    const f = () => { const top = el.getBoundingClientRect().top; for (let i = 0; i < vis.length; i++) { const e = document.getElementById(`pg-${vis[i]}`); if (e && e.getBoundingClientRect().bottom - top > 120) { setCur(i); break; } } };
    el.addEventListener("scroll", f, { passive: true }); return () => el.removeEventListener("scroll", f);
  }, [mode, vis]);

  async function jump(t: Toc) {
    try { let d = t.dest; if (typeof d === "string") d = await doc.getDestination(d); if (!d) return; const idx = typeof d[0] === "object" ? await doc.getPageIndex(d[0]) : d[0]; const i = vis.findIndex((n) => n >= idx + 1); if (i >= 0) { setShowToc(false); setTimeout(() => go(i), 50); } } catch { /* ignore */ }
  }
  // Full screen is a page-level overlay (portalled to <body> so no parent transform can trap it).
  useEffect(() => { if (!full) return; const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, [full]);
  function toggleFull() { setFull((f) => !f); }
  // Pinch to zoom (CSS during the gesture, re-render on release).
  const pinch = useRef<{ d: number; z: number } | null>(null); const sx = useRef<number | null>(null);
  const dist = (t: React.TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const onTS = (e: React.TouchEvent) => { if (e.touches.length === 2) { pinch.current = { d: dist(e.touches), z: zoom }; sx.current = null; } else sx.current = e.touches[0].clientX; };
  const onTM = (e: React.TouchEvent) => { if (pinch.current && e.touches.length === 2) { const z = Math.max(1, Math.min(4, pinch.current.z * (dist(e.touches) / pinch.current.d))); setZoom(Math.round(z * 20) / 20); } };
  const onTE = (e: React.TouchEvent) => {
    if (pinch.current) { if (e.touches.length < 2) pinch.current = null; return; }
    if (mode === "page" && zoom <= 1.05 && sx.current != null && e.changedTouches[0]) { const dx = e.changedTouches[0].clientX - sx.current; if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1)); }
    sx.current = null;
  };

  if (err) return <><p className="text-[11px] font-semibold text-muted mb-1">Reader fallback: {errMsg || "unknown"}</p>{fallback}</>;
  const width = Math.round(w * zoom);
  const n = vis[cur];
  const ui = (<div ref={wrap} className={full ? "fixed inset-0 z-[70] flex flex-col bg-neutral-900" : "flex flex-col"} style={full ? { height: "100dvh", paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" } : { height: "calc(100dvh - 12rem)", minHeight: 420 }}>
    <div className={`flex items-center gap-1.5 flex-wrap ${full ? "p-2 bg-white" : "pb-2"}`}>
      <button className={`rd-btn ${mode === "page" ? "on" : ""}`} onClick={() => { setMode("page"); }}>Reader</button>
      <button className={`rd-btn ${mode === "scroll" ? "on" : ""}`} onClick={() => { setMode("scroll"); setTimeout(() => go(cur), 60); }}>Scroll</button>
      <button className="rd-btn" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(1, Math.round((z - 0.25) * 4) / 4))} disabled={zoom <= 1}>−</button>
      <button className="rd-btn" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(4, Math.round((z + 0.25) * 4) / 4))} disabled={zoom >= 4}>+</button>
      <button className="rd-btn" onClick={() => setShowToc(true)} disabled={!doc}>Contents</button>
      <button className="rd-btn ml-auto" onClick={toggleFull} aria-label={full ? "Exit full screen" : "Full screen"}>{full ? "Exit" : "Full screen"}</button>
    </div>
    <div ref={scroller} className="relative flex-1 overflow-auto rounded-2xl bg-neutral-200" style={{ touchAction: "pan-x pan-y", padding: 8 }} onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE} aria-label={label}>
      {!doc && <div className="absolute inset-0 flex items-center justify-center font-black text-muted">Opening…</div>}
      {doc && mode === "page" && n && <Pg key={`${n}-${width}`} doc={doc} n={n} width={width} eager />}
      {doc && mode === "scroll" && vis.map((p) => <Pg key={`${p}-${width}`} doc={doc} n={p} width={width} eager={Math.abs(p - (n ?? 1)) < 3} />)}
    </div>
    {doc && <div className={`flex items-center gap-2 pt-2 ${full ? "p-2 bg-white" : ""}`}>
      <button className="rd-btn" onClick={() => go(cur - 1)} disabled={cur <= 0} aria-label="Previous page">‹ Previous</button>
      <div className="flex-1 text-center font-black text-sm">{cur + 1} / {vis.length}</div>
      <button className="rd-btn" onClick={() => go(cur + 1)} disabled={cur >= vis.length - 1} aria-label="Next page">Next ›</button>
    </div>}
    {showToc && <div className="fixed inset-0 z-[80] bg-black/50 flex items-end sm:items-center justify-center" onClick={() => setShowToc(false)}>
      <div className="bg-white w-full max-w-md max-h-[75dvh] rounded-t-3xl sm:rounded-3xl p-4 overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center mb-2"><h2 className="text-lg font-black flex-1">Contents</h2><button className="rd-btn" onClick={() => setShowToc(false)}>Close</button></div>
        {toc && toc.length > 0
          ? <ul>{toc.map((t, i) => <li key={i}><button className="w-full text-left py-2 border-b border-line font-bold text-sm" style={{ paddingLeft: t.depth * 14 }} onClick={() => jump(t)}>{t.title}</button></li>)}</ul>
          : <><p className="text-sm font-semibold text-muted mb-2">This file has no chapter list. Pick a page:</p>
            <div className="grid grid-cols-6 gap-1.5">{vis.map((p, i) => <button key={p} className={`rd-btn !px-0 ${i === cur ? "on" : ""}`} onClick={() => { setShowToc(false); setTimeout(() => go(i), 50); }}>{i + 1}</button>)}</div></>}
      </div>
    </div>}
  </div>);
  return full && typeof document !== "undefined" ? createPortal(ui, document.body) : ui;
}
