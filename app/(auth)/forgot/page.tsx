"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { recoveryClient } from "@/lib/supabase/recovery";
import { Notice } from "@/components/ui";

// Remembered on this phone for 30 minutes, so the code box is still there after a trip to the mail app (even if the browser reloaded or reopened the page).
const KEY = "xs-reset-email";
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "null"); return v && typeof v.e === "string" && Date.now() - v.t < 1800000 ? (v.e as string) : null; } catch { return null; } };
const TOO_MANY = /rate|limit|seconds|security purposes/i;

export default function Forgot() {
  const sb = useRef<ReturnType<typeof recoveryClient> | null>(null);
  const client = () => (sb.current ??= recoveryClient());
  const [step, setStep] = useState<"email" | "code" | "password" | "done">("email");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [note, setNote] = useState("");
  useEffect(() => { const e = load(); if (e) { setEmail(e); setStep("code"); } }, []);
  const forget = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };

  const send = async (address: string) => {
    setBusy(true); setErr(""); setNote("");
    const { error } = await client().auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset` });
    setBusy(false);
    if (error) return setErr(TOO_MANY.test(error.message) ? "Too many emails have been sent. Wait a while and try again." : "The email could not be sent. Try again.");
    try { localStorage.setItem(KEY, JSON.stringify({ e: address, t: Date.now() })); } catch { /* ignore */ }
    setEmail(address); setStep("code");
    setNote(`If there is an account for ${address}, a code is on its way. Check your spam folder too.`);
  };
  const check = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr("");
    const token = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\D/g, "");
    if (token.length < 6) return setErr("Type the whole code from the email.");
    setBusy(true);
    const { error } = await client().auth.verifyOtp({ email, token, type: "recovery" });
    setBusy(false);
    if (error) return setErr(TOO_MANY.test(error.message) ? "Too many tries. Wait a minute, then try again." : "That code is wrong or has expired. Use the code from the newest email.");
    setNote(""); setStep("password");
  };
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget); const password = String(f.get("password") ?? "");
    if (password.length < 8) return setErr("Use a password of at least 8 characters.");
    if (password !== String(f.get("again") ?? "")) return setErr("The two passwords are not the same.");
    setBusy(true);
    const { error } = await client().auth.updateUser({ password });
    setBusy(false);
    if (error) return setErr(error.message);
    await client().auth.signOut();
    forget(); setStep("done");
  };

  return (<div className="space-y-4">
    <h1 className="text-3xl font-black text-center">{step === "password" || step === "done" ? "New password" : "Forgot password"}</h1>
    {step === "email" && <>
      <p className="text-sm text-muted text-center font-semibold">Enter your email and we will send you a code to choose a new password.</p>
      <form onSubmit={(e) => { e.preventDefault(); void send(String(new FormData(e.currentTarget).get("email") ?? "").trim()); }} className="space-y-4">
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" /></div>
        {err && <Notice kind="bad">{err}</Notice>}
        <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={busy}>{busy ? "Sending..." : "Send code"}</button>
      </form>
    </>}
    {step === "code" && <form key="code" onSubmit={check} className="space-y-4">
      {note && <Notice kind="ok">{note}</Notice>}
      <div><label className="label" htmlFor="code">Code from the email</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={12} required className="input text-center !text-2xl font-black tracking-widest" /></div>
      {err && <Notice kind="bad">{err}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={busy}>{busy ? "Checking..." : "Continue"}</button>
      <div className="flex justify-between">
        <button type="button" disabled={busy} onClick={() => void send(email)} className="font-black text-info uppercase tracking-wide text-xs p-3">Send again</button>
        <button type="button" onClick={() => { forget(); setErr(""); setNote(""); setStep("email"); }} className="font-black text-info uppercase tracking-wide text-xs p-3">Change email</button>
      </div>
    </form>}
    {step === "password" && <form key="password" onSubmit={save} className="space-y-4">
      <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
      <div><label className="label" htmlFor="again">Type it again</label><input id="again" name="again" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
      {err && <Notice kind="bad">{err}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={busy}>{busy ? "Saving..." : "Save password"}</button>
    </form>}
    {step === "done" && <><Notice kind="ok">Your password has been changed.</Notice><Link href="/login" className="btn btn-gold w-full">Sign in</Link></>}
    {step !== "done" && <p className="text-center"><Link href="/login" onClick={forget} className="font-black text-info uppercase tracking-wide text-xs">Back to sign in</Link></p>}
  </div>);
}
