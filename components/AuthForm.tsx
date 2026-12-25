"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { Notice } from "@/components/ui";
import { confirmCode, resendCode, restartSignIn, restartSignup, type FormState } from "@/app/(auth)/actions";

export function AuthForm({ action, mode, pending: waiting, signupPending }: { action: (s: FormState, f: FormData) => Promise<FormState>; mode: "login" | "signup"; pending?: string; signupPending?: string }) {
  const [state, run, pending] = useActionState(action, undefined);
  const [show, setShow] = useState(false);
  const [checked, check, checking] = useActionState(confirmCode, undefined);
  const [sent, resend, resending] = useActionState(resendCode, undefined);
  const step = checked?.verify ? checked : state?.verify ? state : waiting ? { verify: waiting } : null;
  // A new account is confirmed with the link in the email, so there is no code to type.
  const su = state?.kind === "signup" && step ? { email: step.verify, message: state.message } : !state && signupPending ? { email: signupPending, message: `We sent a confirmation link to ${signupPending}. Tap it, then sign in.` } : null;
  if (su) return (
    <form action={resend} className="space-y-4">
      <Notice kind="ok">{su.message} Check your spam folder too.</Notice>
      <input type="hidden" name="email" value={su.email} /><input type="hidden" name="kind" value="signup" />
      {sent?.error && <Notice kind="bad">{sent.error}</Notice>}{sent?.message && <Notice kind="ok">{sent.message}</Notice>}
      <Link href="/login" className="btn btn-gold w-full !min-h-14 !text-base">Sign in</Link>
      <button disabled={resending} className="min-h-11 w-full rounded-2xl border-2 border-line font-black text-info">{resending ? "Sending…" : "Send it again"}</button>
      <p className="text-center"><button formAction={restartSignup} formNoValidate className="font-black text-info uppercase tracking-wide text-xs p-3">Use a different email</button></p>
    </form>
  );
  if (step) return (
    <form action={check} className="space-y-4">
      <Notice kind="ok">{state?.message ?? `We sent an email to ${step.verify}. Type the code from the newest one.`} Check your spam folder too.</Notice>
      <input type="hidden" name="email" value={step.verify} />
      <input type="hidden" name="kind" value={state?.kind ?? ""} />
      <div><label className="label" htmlFor="code">Code from the email</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className="input text-center !text-xl tracking-[0.3em]" /></div>
      {checked?.error && <Notice kind="bad">{checked.error}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={checking}>{checking ? "One moment…" : "Confirm"}</button>
      {sent?.error && <Notice kind="bad">{sent.error}</Notice>}{sent?.message && <Notice kind="ok">{sent.message}</Notice>}
      <button formAction={resend} formNoValidate disabled={resending} className="min-h-11 w-full rounded-2xl border-2 border-line font-black text-info">{resending ? "Sending…" : "Send it again"}</button>
      <p className="text-center"><button formAction={restartSignIn} formNoValidate className="font-black text-info uppercase tracking-wide text-xs p-3">Start again or use another account</button></p>
    </form>
  );
  return (
    <form action={run} className="space-y-4" noValidate={false}>
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" /></div>
      {mode === "signup" && <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" className="input" placeholder="08012345678" /></div>}
      <div><label className="label" htmlFor="password">Password</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} className="input !pr-14" />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-1 top-1/2 -translate-y-1/2 grid size-11 place-items-center rounded-xl text-muted">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{show && <path d="M3 3l18 18" />}
            </svg>
          </button>
        </div>{mode === "login" && <p className="text-right mt-2"><Link href="/forgot" className="text-sm font-black text-info">Forgot password?</Link></p>}</div>
      {state?.error && <Notice kind="bad">{state.error}</Notice>}
      {state?.message && <Notice kind="ok">{state.message}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={pending}>{pending ? "One moment…" : mode === "login" ? "Sign in" : "Create account"}</button>
      <p className="text-sm text-muted text-center font-bold">
        {mode === "login" ? <>New here? <Link className="font-black text-info uppercase tracking-wide text-xs ml-1" href="/signup">Create an account</Link></> : <>Already have an account? <Link className="font-black text-info uppercase tracking-wide text-xs ml-1" href="/login">Sign in</Link></>}
      </p>
    </form>
  );
}
