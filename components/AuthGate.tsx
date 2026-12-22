"use client";
import { useEffect, useState } from "react";
import { AuthForm } from "@/components/AuthForm";
import { Notice } from "@/components/ui";
import { login, signup } from "@/app/(auth)/actions";

/** Sign-in page: two plain choices. The email form only appears after one is chosen. */
export function AuthGate({ initial = null, notice }: { initial?: "in" | "up" | null; notice?: string }) {
  useEffect(() => { try { localStorage.removeItem("xs-device-claimed"); } catch { /* ignore */ } }, []);
  const [mode, setMode] = useState<"in" | "up" | null>(initial);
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
    <button type="button" onClick={() => setMode("up")} className="btn btn-gold w-full !min-h-14 !text-base">Create account</button>
    <button type="button" onClick={() => setMode("in")} className={`${big} border-line bg-paper text-info`}>I have an account</button>
  </div>);
}
