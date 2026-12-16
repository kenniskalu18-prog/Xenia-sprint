"use client";
import { useEffect, useState } from "react";

type T = "light" | "dark" | "black";
const OPTS: { v: T; label: string; bg: string; bar: string; dot: string }[] = [
  { v: "light", label: "Light", bg: "#FFFFFF", bar: "#E5E5E5", dot: "#FFC800" },
  { v: "dark", label: "Dark", bg: "#1C1F2B", bar: "#343A50", dot: "#FFC800" },
  { v: "black", label: "Black", bg: "#000000", bar: "#2A2A33", dot: "#FFC800" },
];
/** Light / Dark / Black. Saved on this device and applied before the page paints (see root layout). */
export function ThemePicker() {
  const [t, setT] = useState<T>("light");
  useEffect(() => { try { const v = localStorage.getItem("xs-theme"); if (v === "dark" || v === "black") setT(v); } catch {} }, []);
  const pick = (v: T) => {
    setT(v);
    try { if (v === "light") localStorage.removeItem("xs-theme"); else localStorage.setItem("xs-theme", v); } catch {}
    if (v === "light") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v;
  };
  return (
    <div className="th-grid" role="radiogroup" aria-label="Appearance">
      {OPTS.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={t === o.v} className="th-opt" onClick={() => pick(o.v)}>
          <span className="th-prev" style={{ background: o.bg }}><b style={{ background: o.dot }} /><i style={{ background: o.bar }} /><i style={{ background: o.bar, width: "46%" }} /></span>
          {o.label}
        </button>))}
    </div>);
}
