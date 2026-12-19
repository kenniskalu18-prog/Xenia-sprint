"use client";
import { useState } from "react";
import { AuthForm } from "@/components/AuthForm";
import { Notice } from "@/components/ui";
import { supabaseBrowser } from "@/lib/supabase/client";
import { login, signup } from "@/app/(auth)/actions";

function Google() {
  return (<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.300A12 12 0 1 1 24 12c3.100 0 5.800 1.200 7.900 3.100l5.700-5.700A20 20 0 1 0 44 24c0-1.200-.1-2.400-.4-3.500z" /><path fill="#FF3D00" d="m6.300 14.700 6.600 4.800A12 12 0 0 1 24 12c3.100 0 5.800 1.200 7.900 3.100l5.700-5.700A20 20 0 0 0 6.300 14.700z" /><path fill="#4CAF50" d="M24 44c5.200 0 9.900-2 13.400-5.200l-6.200-5.200A12 12 0 0 1 12.700 28l-6.500 5A20 20 0 0 0 24 44z" /><path fill="#1976D2" d="M43.600 20.500H42V20H24v8h11.300a12 12 0 0 1-4.100 5.600l6.200 5.200C37 39.200 44 34 44 24c0-1.200-.1-2.400-.4-3.500z" /></svg>);
}

/** Sign-in page: Google first, then two plain choices. The email form only appears after one is chosen. */
export function AuthGate({ initial = null, notice }: { initial?: "in" | "up" | null; notice?: string }) {
  const [mode, setMode] = useState<"in" | "up" | null>(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const google = async () => {
    setErr(""); setBusy(true);
    try {
      const base = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      const st = await fetch(`${base}/auth/v1/settings`, { headers: { apikey: key ?? "" } }).then((r) => r.json()).catch(() => null);
      if (st && st.external && st.external.google === false) { setErr("Google sign-in is not switched on yet. Use your email for now."); setBusy(false); return; }
      const { error } = await supabaseBrowser().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } });
      if (error) { setErr("Google sign-in could not start. Try again, or use your email."); setBusy(false); }
    } catch { setErr("Google sign-in could not start. Try again, or use your email."); setBusy(false); }
  };
  if (mode) return (<div className="space-y-4">
    <button type="button" onClick={() => setMode(null)} aria-label="Back" className="h-10 w-10 rounded-full border-2 border-line bg-paper grid place-items-center text-ink"><span aria-hidden className="set-chev" style={{ rotate: "135deg", marginLeft: 3 }} /></button>
    <h1 className="text-3xl font-black text-center">{mode === "in" ? "Welcome back" : "Create your account"}</h1>
    {mode === "up" && <p className="text-sm text-muted text-center font-semibold">Start learning on your own right away. You can join your class later for the class leaderboard.</p>}
    {notice && mode === "in" && <Notice kind="bad">{notice}</Notice>}
    <AuthForm action={mode === "in" ? login : signup} mode={mode === "in" ? "login" : "signup"} />
  </div>);
  const big = "w-full !min-h-14 !text-base font-black rounded-2xl border-2 border-b-4 flex items-center justify-center gap-3";
  return (<div className="space-y-4">
    <h1 className="text-3xl font-black text-center">Let&apos;s get started</h1>
    {notice && <Notice kind="bad">{notice}</Notice>}
    <button type="button" onClick={google} disabled={busy} className={`${big} border-line bg-paper text-ink`}><Google />{busy ? "One moment…" : "Sign in with Google"}</button>
    {err && <Notice kind="bad">{err}</Notice>}
    <div className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-muted"><span className="h-0.5 flex-1 bg-line" />or<span className="h-0.5 flex-1 bg-line" /></div>
    <button type="button" onClick={() => setMode("up")} className="btn btn-gold w-full !min-h-14 !text-base">Create account</button>
    <button type="button" onClick={() => setMode("in")} className={`${big} border-line bg-paper text-info`}>I have an account</button>
  </div>);
}
