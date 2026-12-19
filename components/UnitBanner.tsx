"use client";
import { useEffect, useRef, useState } from "react";

type Sec = { id: string; label: string; title: string; t: string; d: string; top: number };

/** Sticky banner naming the unit you are scrolling through, in that unit's colour. */
export function UnitBanner({ secs, right }: { secs: Sec[]; right?: React.ReactNode }) {
  const [cur, setCur] = useState(0); const [away, setAway] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => {
      const inner = document.getElementById("track-inner"); if (!inner) return;
      const top = inner.getBoundingClientRect().top; const line = (ref.current?.getBoundingClientRect().bottom ?? 120) + 4;
      let k = 0; secs.forEach((x, i) => { if (top + x.top + 6 <= line) k = i; }); setCur(k);
      setAway(inner.getBoundingClientRect().bottom < line + 40);   // the path has ended: leave the Up next card clear
    };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [secs]);
  const s = secs[cur]; if (!s) return null;
  return (<div className="unit-slot"><div ref={ref} className={`unit-banner ${away ? "is-away" : ""}`} style={{ background: s.t }}>
    <div className="unit-banner-t"><span className="unit-banner-k">{s.label}</span><span className="unit-banner-n">{s.title}</span></div>
    {right}
  </div></div>);
}

/** Round button that appears when your current lesson is off screen and takes you straight to it. */
export function JumpToNow({ id }: { id: string }) {
  const [state, setState] = useState<"hidden" | "up" | "down">("hidden");
  useEffect(() => {
    const el = document.getElementById(id); if (!el) return;
    const on = () => { const r = el.getBoundingClientRect(); setState(r.bottom < 110 ? "up" : r.top > window.innerHeight - 90 ? "down" : "hidden"); };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [id]);
  if (state === "hidden") return null;
  return (<button type="button" className="jump-now" aria-label="Go to where you are" onClick={() => document.getElementById(id)?.scrollIntoView({ block: "center", behavior: "smooth" })}>
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: state === "up" ? "rotate(180deg)" : undefined }}><path d="M12 4v15M5 12l7 7 7-7" /></svg>
  </button>);
}
