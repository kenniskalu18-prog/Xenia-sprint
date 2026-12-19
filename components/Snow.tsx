"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { applyAnim } from "@/lib/prefs";

const inSeason = () => { const d = new Date(), m = d.getMonth(), day = d.getDate(); return m === 11 || (m === 0 && day <= 6); };
/** Winter theme from 1 December to 6 January: snow caps (CSS) and a light snowfall. Can be switched off in settings. */
export function Snow({ falling = true }: { falling?: boolean }) {
  const [on, setOn] = useState(false);
  const onMap = (usePathname() ?? "").startsWith("/learn");
  useEffect(() => { applyAnim(); }, []);
  useEffect(() => {
    let off = false; try { off = localStorage.getItem("xs-snow") === "off"; } catch { /* ignore */ }
    const v = inSeason() && !off; setOn(v);
    if (v) document.documentElement.dataset.xmas = "1"; else delete document.documentElement.dataset.xmas;
    return () => { delete document.documentElement.dataset.xmas; };
  }, []);
  if (!on || !falling || !onMap) return null;
  const flakes = Array.from({ length: 46 }, (_, i) => ({ x: `${(i * 37 + (i % 5) * 7) % 100}%`, star: i % 3 === 0, s: `${(i % 3 === 0 ? 8 : 3) + (i % 4)}px`, o: 0.55 + (i % 3) * 0.15, d: `${9 + (i % 7)}s`, w: `-${(i * 1.7) % 12}s`, dx: `${(i % 2 ? 1 : -1) * (14 + (i % 5) * 6)}px` }));
  return <div className="snowfall" aria-hidden>{flakes.map((f, i) => <i key={i} className={f.star ? "st" : undefined} style={{ "--x": f.x, "--s": f.s, "--o": f.o, "--d": f.d, "--w": f.w, "--dx": f.dx } as React.CSSProperties} />)}</div>;
}
