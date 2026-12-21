"use client";
import { useState } from "react";
import { StreakMilestone, tierOf } from "@/components/StreakMilestone";

export function MilestoneGallery({ days, username }: { days: number[]; username: string }) {
  const [open, setOpen] = useState(days[0]);
  return (<>
    <div className="flex flex-wrap gap-2">
      {days.map((d) => { const t = tierOf(d); return <button key={d} type="button" onClick={() => setOpen(d)} className="rounded-full px-4 py-2 text-sm font-black text-white" style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})`, outline: open === d ? "3px solid var(--color-ink)" : "none", outlineOffset: 2 }}>{t.label}</button>; })}
    </div>
    <StreakMilestone key={open} streak={open} username={username} preview />
  </>);
}
