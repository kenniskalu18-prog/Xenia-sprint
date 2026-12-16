"use client";
import { useActionState } from "react";
import Link from "next/link";
import { Notice } from "@/components/ui";
import type { FormState } from "@/app/(auth)/actions";

export function AuthForm({ action, mode }: { action: (s: FormState, f: FormData) => Promise<FormState>; mode: "login" | "signup" }) {
  const [state, run, pending] = useActionState(action, undefined);
  return (
    <form action={run} className="space-y-4" noValidate={false}>
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" /></div>
      <div><label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} className="input" /></div>
      {state?.error && <Notice kind="bad">{state.error}</Notice>}
      {state?.message && <Notice kind="ok">{state.message}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={pending}>{pending ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}</button>
      <p className="text-sm text-muted text-center font-bold">
        {mode === "login" ? <>New here? <Link className="font-black text-info uppercase tracking-wide text-xs ml-1" href="/signup">Create an account</Link></> : <>Already have an account? <Link className="font-black text-info uppercase tracking-wide text-xs ml-1" href="/login">Sign in</Link></>}
      </p>
    </form>
  );
}
