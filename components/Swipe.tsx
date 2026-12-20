"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Drag-to-swipe wrapper. The content follows the finger; let go past the threshold and it slides out
 * and the next one slides in from the other side (like paging through files in a Drive folder).
 * nav: the next/prev callbacks navigate to another page (the new page slides itself in on arrival).
 */
export function Swipe({ children, onNext, onPrev, canNext = true, canPrev = true, nav = false, className, style, peekPrev, peekNext }: { children: ReactNode; onNext: () => void; onPrev: () => void; canNext?: boolean; canPrev?: boolean; nav?: boolean; peekPrev?: ReactNode; peekNext?: ReactNode; className?: string; style?: React.CSSProperties }) {
  const t = useRef<{ x: number; y: number; lock: "h" | "v" | null; skip: boolean; full: boolean; mx: number } | null>(null);
  const [dx, setDx] = useState(0);
  const [anim, setAnim] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  // A page reached by swiping slides in from the side it was dragged towards.
  useEffect(() => {
    if (!nav) return;
    let d = 0; try { d = Number(sessionStorage.getItem("xs-swdir") ?? 0); sessionStorage.removeItem("xs-swdir"); } catch { /* none */ }
    if (!d) return;
    const W = window.innerWidth; setAnim(false); setDx(d * W * 0.8);
    requestAnimationFrame(() => requestAnimationFrame(() => { setAnim(true); setDx(0); }));
  }, [nav]);
  const W = () => box.current?.offsetWidth || window.innerWidth;
  const start = (e: React.TouchEvent) => {
    if (busy.current) return;
    const el = e.target as Element; const skip = e.touches.length > 1 || !!el.closest?.("[data-noswipe],[data-rot]");
    // The full-screen reader is fixed to the screen, so it is not dragged along; a flick there changes file straight away.
    t.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, lock: null, skip, full: !!el.closest?.(".reader-full"), mx: 0 };
  };
  const move = (e: React.TouchEvent) => {
    const s = t.current; if (!s || s.skip) return;
    if (e.touches.length > 1) { s.skip = true; setAnim(true); setDx(0); return; }
    const mx = e.touches[0].clientX - s.x, my = e.touches[0].clientY - s.y;
    if (!s.lock) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; s.lock = Math.abs(mx) > Math.abs(my) * 1.3 ? "h" : "v"; }
    if (s.lock !== "h") return;
    if (s.full) { s.mx = mx; return; }
    const ok = mx < 0 ? canNext : canPrev;
    setAnim(false); setDx(ok ? mx : mx * 0.25);
  };
  const end = () => {
    const s = t.current; t.current = null;
    if (s && s.full && !s.skip && s.lock === "h" && !busy.current) { const dir = s.mx < 0 ? 1 : -1; if (Math.abs(s.mx) >= 70 && (dir === 1 ? canNext : canPrev)) { busy.current = true; try { sessionStorage.setItem("xs-swdir", String(dir)); sessionStorage.setItem("xs-full", "1"); } catch { /* none */ } if (dir === 1) onNext(); else onPrev(); setTimeout(() => { busy.current = false; }, 1500); } return; }
    if (!s || s.skip || s.lock !== "h") { if (dx) { setAnim(true); setDx(0); } return; }
    const w = W(); const dir = dx < 0 ? 1 : -1;
    const ok = dir === 1 ? canNext : canPrev;
    if (!ok || Math.abs(dx) < Math.min(90, w * 0.22)) { setAnim(true); setDx(0); return; }
    busy.current = true; setAnim(true); setDx(-dir * w);
    setTimeout(() => {
      if (nav) { try { sessionStorage.setItem("xs-swdir", String(dir)); } catch { /* none */ } if (dir === 1) onNext(); else onPrev(); setTimeout(() => { busy.current = false; }, 1500); return; }
      if (dir === 1) onNext(); else onPrev();
      setAnim(false); setDx(dir * w * 0.6);
      requestAnimationFrame(() => requestAnimationFrame(() => { setAnim(true); setDx(0); busy.current = false; }));
    }, 170);
  };
  const peek = (node: ReactNode, side: "l" | "r") => (node && dx !== 0 && ((side === "r" && dx < 0) || (side === "l" && dx > 0)) ? <div aria-hidden style={{ position: "absolute", top: 0, [side === "r" ? "left" : "right"]: "100%", width: "100%", minHeight: "70dvh", paddingInline: 16, pointerEvents: "none" }}>{node}</div> : null);
  return (<div style={{ overflowX: "clip", position: "relative" }}><div ref={box} className={className} onTouchStart={start} onTouchMove={move} onTouchEnd={end} onTouchCancel={end}
    style={{ ...style, position: "relative", touchAction: nav ? undefined : "pan-y", transform: dx ? `translate3d(${dx}px,0,0)` : undefined, opacity: dx && !nav ? Math.max(0.35, 1 - Math.abs(dx) / (W() * 1.4)) : 1, transition: anim ? "transform .2s cubic-bezier(.2,.8,.3,1), opacity .2s" : "none", willChange: dx ? "transform" : undefined }}>{children}{peek(peekNext, "r")}{peek(peekPrev, "l")}</div></div>);
}
