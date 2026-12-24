"use client";
import { useState } from "react";
import Link from "next/link";
import { recoveryClient } from "@/lib/supabase/recovery";
import { Notice } from "@/components/ui";

export default function Forgot() {
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(""); const [err, setErr] = useState("");
  const [email, setEmail] = useState(""); const [changed, setChanged] = useState(false);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget), password = String(f.get("password") ?? "");
    if (password.length < 8) return setErr("Use a password of at least 8 characters.");
    setBusy(true);
    const c = recoveryClient();
    const v = await c.auth.verifyOtp({ email, token: String(f.get("code") ?? "").replace(/\D/g, ""), type: "recovery" });
    const u = v.error ? v : await c.auth.updateUser({ password });
    if (!v.error) await c.auth.signOut();
    setBusy(false);
    if (v.error) setErr("That is not the code from the newest email."); else if (u.error) setErr("The password could not be saved. Ask for a new email."); else setChanged(true);
  };
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setErr("");
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    const { error } = await recoveryClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset` });
    setBusy(false);
    if (error) setErr(/rate|limit|seconds/i.test(error.message) ? "Too many emails have been sent. Wait a while and try again." : "The email could not be sent. Try again.");
    else { setEmail(email); setDone(`If there is an account for ${email}, an email is on its way. Type its code below, or tap the button in it. Check your spam folder too.`); }
  };
  return (<div className="space-y-4">
    <h1 className="text-3xl font-black text-center">Forgot password</h1>
    <p className="text-sm text-muted text-center font-semibold">Enter your email and we will send you a code to choose a new password.</p>
    {changed ? <><Notice kind="ok">Your password has been changed.</Notice><Link href="/login" className="btn btn-gold w-full">Sign in</Link></>
    : done ? <form onSubmit={save} className="space-y-4">
      <Notice kind="ok">{done}</Notice>
      <div><label className="label" htmlFor="code">Code from the email</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className="input text-center !text-xl tracking-[0.3em]" /></div>
      <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
      {err && <Notice kind="bad">{err}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={busy}>{busy ? "Saving..." : "Save password"}</button>
      <button type="button" className="min-h-11 w-full font-black text-muted" onClick={() => { setDone(""); setErr(""); }}>Send a new code</button>
    </form>
    : <form onSubmit={send} className="space-y-4">
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" /></div>
      {err && <Notice kind="bad">{err}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={busy}>{busy ? "Sending..." : "Send my code"}</button>
    </form>}
    <p className="text-center"><Link href="/login" className="font-black text-info uppercase tracking-wide text-xs">Back to sign in</Link></p>
  </div>);
}
