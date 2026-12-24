"use client";
import { useState } from "react";
import { Icon } from "@/components/Icons";

export const QTYPES = [
  ["mcq", "Multiple choice"], ["multi", "Select all that apply"], ["tfset", "True or false sets"], ["match", "Matching"],
  ["type", "Type the answer"], ["explain", "Explain in words"], ["fill", "Fill in the blanks"], ["order", "Put in order"], ["sort", "Sort into groups"],
] as const;
export const ALL_TYPES = QTYPES.map(([k]) => k as string);

/** Drop-down of question types with Select all. `counts` (optional) shows how many questions each type has in the chosen topics. */
export function TypePicker({ value, onChange, counts }: { value: Set<string>; onChange: (v: Set<string>) => void; counts?: Record<string, number> }) {
  const [open, setOpen] = useState(false);
  const all = value.size === ALL_TYPES.length;
  const flip = (k: string) => { const x = new Set(value); if (x.has(k)) x.delete(k); else x.add(k); onChange(x); };
  const label = all ? "All types" : value.size === 0 ? "Choose types" : value.size <= 2 ? QTYPES.filter(([k]) => value.has(k)).map(([, l]) => l).join(", ") : `${value.size} types`;
  const rows = QTYPES.filter(([k]) => !counts || (counts[k] ?? 0) > 0 || value.has(k));
  return (<div className="tp">
    <button type="button" className="tp-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}><span>{label}</span><span className={`bz-chev ${open ? "up" : ""}`} aria-hidden><Icon name="back" size={16} /></span></button>
    {open && <div className="tp-list" role="group" aria-label="Question types">
      <button type="button" className="tp-row all" aria-pressed={all} onClick={() => onChange(all ? new Set() : new Set(ALL_TYPES))}><span className={`bz-tick ${all ? "on" : value.size ? "part" : ""}`} aria-hidden>{all ? "✓" : value.size ? "–" : ""}</span><span className="flex-1 text-left">Select all</span></button>
      {rows.map(([k, l]) => (<button key={k} type="button" className="tp-row" aria-pressed={value.has(k)} onClick={() => flip(k)}><span className={`bz-tick ${value.has(k) ? "on" : ""}`} aria-hidden>{value.has(k) ? "✓" : ""}</span><span className="flex-1 text-left">{l}</span>{counts && <span className="bz-n">{counts[k] ?? 0}</span>}</button>))}
    </div>}
  </div>);
}
