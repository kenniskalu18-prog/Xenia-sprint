"use client";
import { useState, useTransition } from "react";
import { setLeaderboardVisibilityAction } from "@/app/(app)/actions";

/** Saves immediately on tap, so the choice survives a refresh without pressing "Save changes". */
export function PrivacyToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  function flip(next: boolean) {
    setOn(next); setErr("");
    start(async () => {
      const ok = await setLeaderboardVisibilityAction(next);
      if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); }
    });
  }
  return (
    <div>
      <label className="flex items-center justify-between gap-4 font-bold">
        <span>Show me on class leaderboards<span className="block text-xs text-muted font-semibold">{on ? "Classmates can see your name and XP." : "You are hidden. Classmates cannot see you."}</span></span>
        <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" />
      </label>
      {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}
    </div>
  );
}
