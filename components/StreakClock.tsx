"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";

/** Seconds left until midnight in the learner's timezone. */
export function secsLeft(tz: string) {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(new Date());
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0) % 24;
  return 86400 - (g("hour") * 3600 + g("minute") * 60 + g("second"));
}
export const fmtLeft = (s: number) => `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;

/** Time left to keep the streak alive today. Turns into a warning in the last 6 hours. */
export function StreakClock({ streak, doneToday, tz }: { streak: number; doneToday: boolean; tz: string }) {
  const [s, setS] = useState<number | null>(null);
  useEffect(() => { const f = () => setS(secsLeft(tz)); f(); const i = setInterval(f, 30000); return () => clearInterval(i); }, [tz]);
  if (s === null || streak < 1) return null;
  const risk = !doneToday && s < 6 * 3600;
  return (<section aria-label="Time left today" className="card flex items-center gap-3" style={risk ? { borderColor: "#E5484D", background: "color-mix(in srgb, #E5484D 10%, var(--color-paper))" } : undefined}>
    <span className="grid size-11 place-items-center rounded-full shrink-0" style={{ background: risk ? "#E5484D" : "var(--color-snow)", color: risk ? "#fff" : "var(--color-muted)" }}><Icon name="fire" size={24} /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-black">{doneToday ? "Streak safe for today" : risk ? "Your streak is about to end" : "Finish a lesson today to keep your streak"}</span>
      <span className="block text-sm font-bold text-muted">{doneToday ? `New day starts in ${fmtLeft(s)}` : `${fmtLeft(s)} left today`}</span>
    </span>
  </section>);
}
