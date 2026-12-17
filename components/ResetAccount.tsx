"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { resetAccountAction } from "@/app/(app)/actions";

/** Settings: wipe all progress after the password is confirmed. */
export function ResetAccount() {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const r = useRouter();
  const go = () => start(async () => {
    setErr(null);
    const res = await resetAccountAction(pw);
    if (res.error) { setErr(res.error); return; }
    try { Object.keys(localStorage).filter((k) => /^(xs-planner|xs-pg|xs-ext|xs-miss)/.test(k)).forEach((k) => localStorage.removeItem(k)); sessionStorage.clear(); } catch { /* ignore */ }
    r.push("/learn"); r.refresh();
  });
  if (!open) return <button type="button" className="btn w-full !text-bad" onClick={() => setOpen(true)}>Reset my account and start again</button>;
  return (<div className="rounded-2xl border-2 border-bad/40 bg-white p-4 space-y-3">
    <h3 className="font-black text-bad-dark">Start again from the beginning?</h3>
    <p className="text-sm font-semibold text-muted">This clears your XP, streaks, hearts, badges, quiz history, lesson progress and ticks. Your login, name and picture stay. It cannot be undone.</p>
    <div><label className="label" htmlFor="rp">Your password</label><input id="rp" type="password" autoComplete="current-password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
    {err && <p role="alert" className="text-sm font-black text-bad-dark">{err}</p>}
    <div className="flex gap-2"><button type="button" className="btn flex-1" onClick={() => { setOpen(false); setPw(""); setErr(null); }}>Cancel</button>
      <button type="button" className="btn btn-bad flex-1" disabled={pending || !pw} onClick={go}>{pending ? "Resetting…" : "Reset everything"}</button></div>
  </div>);
}
