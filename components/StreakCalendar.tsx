"use client";
import { useState } from "react";
import { Icon } from "@/components/Icons";
import { FreezeIcon } from "@/components/FreezeIcon";

/** Month view. Days you earned XP are marked with a flame colour; today is outlined, days a freeze saved are iced over. */
export function StreakCalendar({ days, today, frozen = [] }: { days: string[]; today: string; frozen?: string[] }) {
  const on = new Set(days); const ice = new Set(frozen.filter((d) => !on.has(d)));
  const [y0, m0] = today.split("-").map(Number);
  const [view, setView] = useState({ y: y0, m: m0 - 1 });
  const first = new Date(view.y, view.m, 1), len = new Date(view.y, view.m + 1, 0).getDate();
  const cells = [...Array(first.getDay()).fill(0), ...Array.from({ length: len }, (_, i) => i + 1)];
  const key = (d: number) => `${view.y}-${String(view.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const go = (d: number) => setView((v) => { const n = new Date(v.y, v.m + d, 1); return { y: n.getFullYear(), m: n.getMonth() }; });
  return (<div className="card space-y-3">
    <div className="flex items-center justify-between"><button type="button" aria-label="Previous month" onClick={() => go(-1)} className="p-1 text-muted"><Icon name="back" size={22} /></button>
      <div className="font-black">{first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</div>
      <button type="button" aria-label="Next month" onClick={() => go(1)} className="p-1 text-muted rotate-180"><Icon name="back" size={22} /></button></div>
    <div className="grid grid-cols-7 gap-y-1.5 text-center text-xs font-black text-muted">{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => <div key={d}>{d}</div>)}</div>
    <div className="grid grid-cols-7 gap-y-1.5 text-center">{cells.map((d, i) => d === 0 ? <div key={i} /> : (
      <div key={i} className="grid place-items-center"><span className={`relative grid place-items-center size-9 rounded-full text-sm font-black tabular-nums ${on.has(key(d)) ? "bg-orange-500 text-white" : ice.has(key(d)) ? "cal-ice" : "text-ink"} ${key(d) === today ? "ring-2 ring-info" : ""}`}
        aria-label={ice.has(key(d)) ? `${d}, saved by a streak freeze` : undefined}>{d}{ice.has(key(d)) && <span className="cal-ice-flake" aria-hidden><FreezeIcon size={11} /></span>}</span></div>))}
</div>
  </div>);
}
