"use client";
import { useEffect, useState } from "react";

/** Days left to win this month, with a bar that fills as the month runs out. Prizes count from January 2027. */
export function MonthLeft() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date(Date.now() + 3600000)); }, []); // Lagos is UTC+1
  if (!now) return null;
  const y = now.getUTCFullYear(), m = now.getUTCMonth(), day = now.getUTCDate();
  const total = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), left = total - day + 1;
  const month = new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  const soon = y < 2027;
  return (<span className="mt-1 block">
    <span className="block h-3 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={soon ? 0 : day}><span className="block h-full rounded-full bg-gold" style={{ width: `${soon ? 0 : Math.round((day / total) * 100)}%` }} /></span>
    <span className="mt-1 block text-xs font-black text-gold-deep">{soon ? `Prizes start in ${left} ${left === 1 ? "day" : "days"}` : `${left} ${left === 1 ? "day" : "days"} left in ${month}`}</span>
  </span>);
}
