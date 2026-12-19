"use client";
import { useState, useTransition } from "react";
import { setLeaderboardVisibilityAction, setPrivateAccountAction } from "@/app/(app)/actions";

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
        <span>Show me on leaderboards<span className="block text-xs text-muted font-semibold">{on ? "Other learners can see your name and XP on the general and class boards." : "You are hidden from every leaderboard."}</span></span>
        <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" />
      </label>
      {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}
    </div>
  );
}

/** Private account: off by default; people who open a private profile see only a lock. */
export function PrivateAccountToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const ok = await setPrivateAccountAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Private account<span className="block text-xs text-muted font-semibold">{on ? "Only your name and picture are visible." : "Anyone in the app can view your profile and follow you."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}
