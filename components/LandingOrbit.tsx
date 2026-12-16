"use client";
import { useEffect, useRef, useState } from "react";
import { THEMES } from "@/lib/theme";

type S = { slug: keyof typeof THEMES; name: string; blurb: string };

/** Swipeable 3D wheel of subjects for the landing page: tap or swipe a card to bring it to the centre. */
export function LandingOrbit({ subjects }: { subjects: S[] }) {
  const n = subjects.length;
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(true);
  const drag = useRef<number | null>(null);
  const go = (i: number) => { setAuto(false); setIdx(((i % n) + n) % n); };
  useEffect(() => { if (!auto) return; const t = setInterval(() => setIdx((i) => (i + 1) % n), 3800); return () => clearInterval(t); }, [auto, n]);
  const off = (i: number) => { let d = i - idx; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; };
  const cur = subjects[idx]; const ct = THEMES[cur.slug];
  return (<div className="lo">
    <div className="lo-stage" role="listbox" aria-label="Subjects" tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(idx + 1); if (e.key === "ArrowLeft") go(idx - 1); }}
      onPointerDown={(e) => { drag.current = e.clientX; }}
      onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d == null) return; const dx = e.clientX - d; if (Math.abs(dx) > 36) go(dx < 0 ? idx + 1 : idx - 1); }}>
      {subjects.map((s, i) => { const o = off(i), a = Math.abs(o), t = THEMES[s.slug]; return (
        <button key={s.slug} type="button" role="option" aria-selected={o === 0} tabIndex={-1} className={`lo-card ${o === 0 ? "is-on" : ""}`}
          style={{ background: `linear-gradient(150deg, ${t.hi} -30%, ${t.t} 40%, ${t.d} 105%)`, transform: `translateX(calc(-50% + ${o * 128}px)) translateZ(${-a * 110}px) rotateY(${-o * 34}deg) scale(${1 - a * 0.13})`,
            opacity: a > 1.5 ? 0 : 1 - a * 0.25, zIndex: 10 - Math.round(a * 3), pointerEvents: a > 1.5 ? "none" : "auto" }}
          onClick={() => { if (o !== 0) go(i); }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/landing/${s.slug}.webp`} alt={s.name} draggable={false} loading="eager" decoding="async" />
        </button>); })}
    </div>
    <div className="lo-dots" aria-hidden>{subjects.map((s, i) => <i key={s.slug} className={i === idx ? "on" : ""} style={i === idx ? { background: THEMES[s.slug].t } : undefined} />)}</div>
    <div className="lo-text" aria-live="polite"><h3 className="lp-name" style={{ color: ct.d }}>{cur.name}</h3><p>{cur.blurb}</p></div>
  </div>);
}
