"use client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useCallback, useEffect, useState, useTransition } from "react";
import { setLeaderboardVisibilityAction, setGeneralVisibilityAction, setPrivateAccountAction, setLeagueVisibilityAction, setFeedSharingAction } from "@/app/(app)/actions";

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
        <span>Show me on class leaderboards<span className="block text-xs text-muted font-semibold">{on ? "Classmates can see your name and XP on your class boards." : "Classmates cannot see you on class boards. You still see the board and your own place on it."}</span></span>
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

/** Separate choice for the general (all learners) leaderboard. Hiding on more than 3 days of a month rules out that month's prize. */
export function GeneralBoardToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  const [days, setDays] = useState<{ used: number; max: number; left: number } | null>(null);
  const load = useCallback(() => { void supabaseBrowser().rpc("my_hidden_days").then(({ data }) => { if (data) setDays(data as { used: number; max: number; left: number }); }); }, []);
  useEffect(load, [load]);
  function flip(next: boolean) {
    if (!next && days && days.left === 0 && !window.confirm("You have used all 3 hidden days this month. If you hide on another day you cannot win this month's prize. Hide anyway?")) return;
    setOn(next); setErr(""); start(async () => { const ok = await setGeneralVisibilityAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } load(); }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Show me on the general leaderboard<span className="block text-xs text-muted font-semibold">{on ? "Everyone in your league can see your name and XP." : "You are hidden from the general leaderboard."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {days && <p className={`mt-2 text-sm font-black ${days.used > days.max ? "text-bad" : "text-gold-deep"}`}>{days.used > days.max ? "Hidden on more than 3 days: you cannot win this month's prize." : `${days.left} of ${days.max} hidden days left this month`}</p>}
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}

/** Whether your league badge shows next to your name on class boards. On by default. */
export function LeagueBadgeToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const ok = await setLeagueVisibilityAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Show my league next to my name<span className="block text-xs text-muted font-semibold">{on ? "Classmates see your league badge on class boards." : "Your league badge is hidden."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}

/** Whether people need your permission before adding you to a group. Off by default, so anyone can add anyone. */
export function GroupAddToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const { data, error } = await supabaseBrowser().rpc("set_group_add_approval", { p_on: next }); if (error || data !== true) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Ask me before adding me to a group<span className="block text-xs text-muted font-semibold">{on ? "People must send you a request first. You choose whether to join." : "Anyone can add you to a group without asking."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}

/** Whether finished lessons and new achievements appear on your followers' feeds. On by default. */
export function FeedShareToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial); const [err, setErr] = useState(""); const [pending, start] = useTransition();
  function flip(next: boolean) { setOn(next); setErr(""); start(async () => { const ok = await setFeedSharingAction(next); if (!ok) { setOn(!next); setErr("Could not save. Check your connection and try again."); } }); }
  return (<div><label className="flex items-center justify-between gap-4 font-bold"><span>Show my achievements on the feed<span className="block text-xs text-muted font-semibold">{on ? "People who follow you see your new achievements and finished lessons on their feed." : "Your achievements and finished lessons are not shown on anyone's feed."}</span></span>
    <input type="checkbox" checked={on} disabled={pending} onChange={(e) => flip(e.target.checked)} className="size-7 accent-[#d9a600] shrink-0" /></label>
    {err && <p className="mt-2 text-sm font-bold text-bad" role="alert">{err}</p>}</div>);
}
