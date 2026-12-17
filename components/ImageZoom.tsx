"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Pt = { x: number; y: number };
const MAX = 6;

/** Mounted once: tap any lesson or question figure to open it full screen with pinch, wheel and double-tap zoom. */
export function ImageZoom() {
  const [src, setSrc] = useState<{ url: string; cap: string } | null>(null);
  const [t, setT] = useState({ s: 1, x: 0, y: 0 });
  const tr = useRef(t); tr.current = t;
  const ptrs = useRef(new Map<number, Pt>());
  const last = useRef<{ d: number; c: Pt } | null>(null);
  const moved = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.(".fig img, .qfig img, .dfig img") as HTMLImageElement | null;
      if (!el) return;
      e.preventDefault();
      const cap = el.closest("figure")?.querySelector("figcaption")?.textContent ?? el.alt ?? "";
      setSrc({ url: el.currentSrc || el.src, cap }); setT({ s: 1, x: 0, y: 0 });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const close = useCallback(() => setSrc(null), []);
  useEffect(() => {
    if (!src) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "+" || e.key === "=") zoom(1.4); if (e.key === "-") zoom(1 / 1.4); };
    document.addEventListener("keydown", k);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = prev; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, close]);

  const clamp = (v: { s: number; x: number; y: number }) => {
    const s = Math.min(MAX, Math.max(1, v.s));
    if (s === 1) return { s, x: 0, y: 0 };
    const b = box.current?.getBoundingClientRect(); const lim = b ? { x: (b.width * (s - 1)) / 2 + 40, y: (b.height * (s - 1)) / 2 + 40 } : { x: 9999, y: 9999 };
    return { s, x: Math.max(-lim.x, Math.min(lim.x, v.x)), y: Math.max(-lim.y, Math.min(lim.y, v.y)) };
  };
  const zoomAt = (f: number, c: Pt) => {
    const b = box.current?.getBoundingClientRect(); if (!b) return;
    const cur = tr.current; const s = Math.min(MAX, Math.max(1, cur.s * f)); const r = s / cur.s;
    const cx = c.x - (b.left + b.width / 2), cy = c.y - (b.top + b.height / 2);
    setT(clamp({ s, x: cx - (cx - cur.x) * r, y: cy - (cy - cur.y) * r }));
  };
  const zoom = (f: number) => { const b = box.current?.getBoundingClientRect(); if (b) zoomAt(f, { x: b.left + b.width / 2, y: b.top + b.height / 2 }); };

  const down = (e: React.PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved.current = false; last.current = null; };
  const move = (e: React.PointerEvent) => {
    const p = ptrs.current; if (!p.has(e.pointerId)) return;
    const prev = p.get(e.pointerId)!; p.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (p.size === 2) {
      const [a, b] = [...p.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (last.current) zoomAt(d / last.current.d, c);
      last.current = { d, c }; moved.current = true;
    } else if (p.size === 1) {
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      if (Math.abs(dx) + Math.abs(dy) > 1) moved.current = true;
      if (tr.current.s > 1) setT((c) => clamp({ ...c, x: c.x + dx, y: c.y + dy }));
    }
  };
  const up = (e: React.PointerEvent) => { ptrs.current.delete(e.pointerId); last.current = null; };
  const wheel = (e: React.WheelEvent) => zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, { x: e.clientX, y: e.clientY });
  const dbl = (e: React.MouseEvent) => { if (tr.current.s > 1) setT({ s: 1, x: 0, y: 0 }); else zoomAt(2.5, { x: e.clientX, y: e.clientY }); };

  if (!src) return null;
  return (<div className="zoom" role="dialog" aria-modal="true" aria-label="Zoomed image">
    <div className="zoom-bar">
      <span className="zoom-cap">{src.cap}</span>
      <button type="button" onClick={() => zoom(1 / 1.4)} aria-label="Zoom out">−</button>
      <button type="button" onClick={() => zoom(1.4)} aria-label="Zoom in">+</button>
      <button type="button" onClick={() => setT({ s: 1, x: 0, y: 0 })} aria-label="Reset zoom">Reset</button>
      <button type="button" className="zoom-x" onClick={close} aria-label="Close">✕</button>
    </div>
    <div ref={box} className="zoom-stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel} onDoubleClick={dbl}
      onClick={(e) => { if (e.target === e.currentTarget && !moved.current && tr.current.s === 1) close(); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src.url} alt={src.cap} draggable={false} style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})` }} />
    </div>
    <div className="zoom-hint">Pinch or scroll to zoom. Double-tap to zoom in or out. Drag to move.</div>
  </div>);
}
