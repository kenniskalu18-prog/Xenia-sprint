"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Bee } from "@/components/Bee";

/** Follow / Following toggle. Unfollowing asks first, and warns when it would end a Friend Streak. */
export function FollowButton({ id, initial, small = false, wide = false, onChange }: { id: string; initial: boolean; small?: boolean; wide?: boolean; onChange?: (on: boolean) => void }) {
  const router = useRouter();
  const [on, setOn] = useState(initial); const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(false); const [streak, setStreak] = useState<number | null>(null);
  const set = async (next: boolean) => { setBusy(true); const { data } = await supabaseBrowser().rpc("follow_user", { p_user: id, p_on: next }); setBusy(false); if ((data as { ok?: boolean } | null)?.ok) { setOn(next); onChange?.(next); router.refresh(); } };
  const tap = async () => {
    if (!on) { void set(true); return; }
    setStreak(null); setAsk(true);
    const { data } = await supabaseBrowser().rpc("friend_streak_with", { p_user: id }); setStreak(typeof data === "number" ? data : 0);
  };
  return (<>
    <button type="button" disabled={busy} onClick={tap} aria-pressed={on} className={`${on ? "btn" : "btn btn-info"} ${wide ? "w-full" : ""} ${small ? "!min-h-9 !py-1 !px-4 !text-xs" : ""}`}>{on ? "Following" : "Follow"}</button>
    {ask && createPortal(<div className="fixed inset-0 z-[95] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Unfollow" style={{ background: "rgba(0,0,0,.55)" }} onClick={() => setAsk(false)}>
      <div onClick={(e) => e.stopPropagation()} className="mx-auto w-full max-w-2xl bg-paper rounded-t-3xl px-5 pt-5 space-y-4 text-center" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        <div className="grid place-items-center"><Bee pose="encourage" size={110} label="" /></div>
        <h2 className="text-2xl leading-tight">{streak && streak > 0 ? `Wait! Unfollowing also ends your ${streak}-day Friend Streak` : "Unfollow this person?"}</h2>
        <p className="font-semibold text-muted">{streak && streak > 0 ? "You built it together. Stay friends to keep it going." : "Their lessons will leave your feed. You can follow again any time."}</p>
        <button type="button" className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => setAsk(false)}>STAY FRIENDS</button>
        <button type="button" disabled={busy} className="w-full min-h-12 font-black text-bad-dark" onClick={async () => { await set(false); setAsk(false); }}>Unfollow</button>
      </div></div>, document.body)}
  </>);
}
