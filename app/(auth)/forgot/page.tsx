"use client";
import { useState } from "react";
import Link from "next/link";
import { recoveryClient } from "@/lib/supabase/recovery";
import { Notice } from "@/components/ui";

export default function Forgot() {
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(""); const [err, setErr] = useState("");
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setErr("");
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    const { error } = await recoveryClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset` });
    setBusy(false);
    if (error) setErr(/rate|limit|seconds/i.test(error.message) ? "Too many emails have been sent. Wait a while and try again." : "The email could not be sent. Try again.");
    else setDone(`If there is an account for ${email}, a reset link is on its way. Check your spam folder too.`);
  };
  return (<div className="space-y-4">
    <h1 className="text-3xl font-black text-center">Forgot password</h1>
    <p className="text-sm text-muted text-center font-semibold">Enter your email and we will send you a link to choose a new password.</p>
    <form onSubmit={send} className="space-y-4">
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" /></div>
      {err && <Notice kind="bad">{err}</Notice>}{done && <Notice kind="ok">{done}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</button>
    </form>
    <p className="text-center"><Link href="/login" className="font-black text-info uppercase tracking-wide text-xs">Back to sign in</Link></p>
  </div>);
}
