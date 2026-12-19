"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export function UsernameField({ initial }: { initial: string }) {
  const [v, setV] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true); setMsg(null);
    const { data } = await supabaseBrowser().rpc("set_username", { p: v });
    const r = data as { ok: boolean; why?: string; username?: string } | null;
    setBusy(false);
    if (r?.ok) { setV(r.username ?? v); setMsg({ ok: true, t: "Saved." }); }
    else setMsg({ ok: false, t: r?.why === "taken" ? "That username is taken." : r?.why === "format" ? "Use 3 to 20 letters, numbers or underscores." : "Could not save." });
  };
  return (<div>
    <label className="label" htmlFor="uname">Username</label>
    <div className="flex gap-2"><div className="relative flex-1"><span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-muted" aria-hidden>@</span>
      <input id="uname" className="input !pl-9" value={v} onChange={(e) => setV(e.target.value.toLowerCase())} autoCapitalize="off" autoCorrect="off" maxLength={20} /></div>
      <button type="button" onClick={save} disabled={busy || v === initial} className="btn btn-gold">Save</button></div>
    <p className={`text-xs mt-1 font-semibold ${msg ? (msg.ok ? "text-ok" : "text-bad") : "text-muted"}`}>{msg?.t ?? "Friends find you by this name. Letters, numbers and underscores."}</p>
  </div>);
}
