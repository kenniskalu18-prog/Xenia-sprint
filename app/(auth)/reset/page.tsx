"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { recoveryClient } from "@/lib/supabase/recovery";
import { Notice } from "@/components/ui";

export default function Reset() {
  const sb = useRef<ReturnType<typeof recoveryClient> | null>(null);
  const [state, setState] = useState<"checking" | "ready" | "bad" | "done">("checking");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => {
    if (sb.current) return;
    const c = recoveryClient(); sb.current = c;
    const h = new URLSearchParams(window.location.hash.slice(1));
    const access_token = h.get("access_token"), refresh_token = h.get("refresh_token");
    if (!access_token || !refresh_token || h.get("type") !== "recovery") { setState("bad"); return; }
    window.history.replaceState(null, "", "/reset");   // do not leave the one-time session in the address bar
    c.auth.setSession({ access_token, refresh_token }).then(({ error }) => setState(error ? "bad" : "ready"));
  }, []);
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget); const password = String(f.get("password") ?? "");
    if (password.length < 8) return setErr("Use a password of at least 8 characters.");
    if (password !== String(f.get("again") ?? "")) return setErr("The two passwords are not the same.");
    setBusy(true);
    const { error } = await sb.current!.auth.updateUser({ password });
    setBusy(false);
    if (error) return setErr(error.message);
    await sb.current!.auth.signOut();
    setState("done");
  };
  return (<div className="space-y-4">
    <h1 className="text-3xl font-black text-center">New password</h1>
    {state === "checking" && <p className="text-center font-bold text-muted">Checking your link...</p>}
    {state === "bad" && <><Notice kind="bad">That link was already used, or a newer email replaced it.</Notice><Link href="/forgot" className="btn btn-gold w-full">Send a new link</Link></>}
    {state === "done" && <><Notice kind="ok">Your password has been changed.</Notice><Link href="/login" className="btn btn-gold w-full">Sign in</Link></>}
    {state === "ready" && <form onSubmit={save} className="space-y-4">
      <div><label className="label" htmlFor="password">New password</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
      <div><label className="label" htmlFor="again">Type it again</label><input id="again" name="again" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
      {err && <Notice kind="bad">{err}</Notice>}
      <button className="btn btn-gold w-full !min-h-14 !text-base" disabled={busy}>{busy ? "Saving..." : "Save password"}</button>
    </form>}
  </div>);
}
