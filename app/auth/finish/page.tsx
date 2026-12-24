"use client";
import { useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Finish() {
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const access_token = hash.get("access_token"), refresh_token = hash.get("refresh_token");
    const fail = () => window.location.replace("/login?error=link");
    if (!access_token || !refresh_token) { fail(); return; }
    window.history.replaceState(null, "", "/auth/finish");
    supabaseBrowser().auth.setSession({ access_token, refresh_token }).then(({ error }) => (error ? fail() : window.location.replace("/learn")), fail);
  }, []);
  return <main className="min-h-dvh grid place-items-center p-6 text-center font-black text-xl">Signing you in…</main>;
}
