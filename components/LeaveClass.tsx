"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { leaveClassAction } from "@/app/(app)/actions";

export function LeaveClass() {
  const [ask, setAsk] = useState(false);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  function go() {
    setErr("");
    start(async () => { const r = await leaveClassAction(); if (r.ok) { setAsk(false); router.refresh(); } else setErr(r.error ?? "Could not leave."); });
  }
  return (
    <div className="space-y-2">
      {!ask ? <button type="button" className="btn w-full" onClick={() => setAsk(true)}>Leave my class</button> : (
        <div className="rounded-2xl bg-snow p-3 space-y-2">
          <p className="text-sm font-semibold">Leave your class and carry on with personal study? You keep your XP and progress, but you will no longer appear on the class leaderboard. You can rejoin later with a class code.</p>
          <div className="flex gap-2"><button type="button" className="btn flex-1" onClick={() => setAsk(false)} disabled={pending}>Stay</button><button type="button" className="btn btn-gold flex-1" onClick={go} disabled={pending}>{pending ? "Leaving…" : "Yes, leave"}</button></div>
        </div>)}
      {err && <p className="text-sm font-bold text-bad" role="alert">{err}</p>}
    </div>);
}
