"use client";
import { useRef, useState } from "react";

type T = { s: number; x: number; y: number };
/** Pinch, double-tap or use the buttons to zoom a picture inside its own frame, then drag to look around. A plain tap still calls onTap. */
export function ZoomBox({ children, onTap, className = "", style }: { children: React.ReactNode; onTap?: () => void; className?: string; style?: React.CSSProperties }) {
  const [t, setT] = useState<T>({ s: 1, x: 0, y: 0 });
  const box = useRef<HTMLDivElement>(null);
  const ptr = useRef(new Map<number, { x: number; y: number }>());
  const g = useRef({ d: 0, moved: false, last: 0, base: t });
  const clamp = (n: T): T => { const w = box.current?.clientWidth ?? 0, h = box.current?.clientHeight ?? 0; const s = Math.max(1, Math.min(6, n.s)); const mx = (s - 1) * w / 2, my = (s - 1) * h / 2; return { s, x: s === 1 ? 0 : Math.max(-mx, Math.min(mx, n.x)), y: s === 1 ? 0 : Math.max(-my, Math.min(my, n.y)) }; };
  const set = (n: T) => setT(clamp(n));
  const down = (e: React.PointerEvent) => { ptr.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); g.current.base = t; g.current.moved = false; if (ptr.current.size === 2) { const [a, b] = [...ptr.current.values()]; g.current.d = Math.hypot(a.x - b.x, a.y - b.y); } };
  const move = (e: React.PointerEvent) => {
    const p = ptr.current.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.current.size === 2) { const [a, b] = [...ptr.current.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (g.current.d) { g.current.moved = true; setT((c) => clamp({ ...c, s: c.s * d / g.current.d })); } g.current.d = d; }
    else if (t.s > 1 && (Math.abs(dx) + Math.abs(dy) > 0)) { if (Math.abs(e.clientX - g.current.base.x) >= 0) g.current.moved = g.current.moved || Math.hypot(dx, dy) > 1.5; setT((c) => clamp({ ...c, x: c.x + dx, y: c.y + dy })); }
  };
  const up = (e: React.PointerEvent) => {
    ptr.current.delete(e.pointerId); g.current.d = 0;
    if (ptr.current.size === 0 && !g.current.moved) {
      const now = Date.now();
      if (now - g.current.last < 320) { g.current.last = 0; set(t.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.6, x: 0, y: 0 }); }
      else { g.current.last = now; const l = now; setTimeout(() => { if (g.current.last === l) { g.current.last = 0; onTap?.(); } }, 330); }
    }
  };
  const btn = "grid size-9 place-items-center rounded-full border-2 border-line bg-paper text-ink font-black text-lg shadow";
  return (<div ref={box} data-noswipe={t.s > 1 ? "" : undefined} className={`relative overflow-hidden ${className}`} style={{ touchAction: t.s > 1 ? "none" : "pan-y", ...style }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => e.stopPropagation()}>
    <div style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})`, transformOrigin: "center", transition: ptr.current.size ? "none" : "transform .18s" }}>{children}</div>
    <div className="absolute right-2 top-2 flex flex-col gap-1.5" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
      <button type="button" aria-label="Zoom in" className={btn} onClick={(e) => { e.stopPropagation(); set({ ...t, s: t.s + 1 }); }}>+</button>
      {t.s > 1 && <button type="button" aria-label="Zoom out" className={btn} onClick={(e) => { e.stopPropagation(); set({ ...t, s: t.s - 1 }); }}>−</button>}
    </div>
  </div>);
}
