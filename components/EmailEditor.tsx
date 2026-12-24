"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Change the sign-in email. The new address must be confirmed from the message sent to it. */
export function EmailEditor({ initial }: { initial: string }) {
  const [v, setV] = useState(initial); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false); const [sentTo, setSentTo] = useState(""); const [code, setCode] = useState("");
  const ok = /^\S+@\S+\.\S+$/.test(v.trim()) && v.trim().toLowerCase() !== initial.toLowerCase();
  const save = async () => { setBusy(true); setMsg(""); const { error } = await supabaseBrowser().auth.updateUser({ email: v.trim() }); setBusy(false); setMsg(error ? "Could not change the email. Try again." : "Check the new address. Type its code below, or tap the button in it."); if (!error) setSentTo(v.trim()); };
  const confirm = async () => { setBusy(true); const { error } = await supabaseBrowser().auth.verifyOtp({ email: sentTo, token: code.replace(/\D/g, ""), type: "email_change" }); setBusy(false); if (error) setMsg("That is not the code from the newest email."); else { setSentTo(""); setMsg("Confirmed. If a message also went to your old address, confirm that one too."); } };
  return (<div className="set-card space-y-3"><label className="label" htmlFor="em">Email</label>
    <div className="flex gap-2"><input id="em" type="email" inputMode="email" autoComplete="email" value={v} onChange={(e) => setV(e.target.value)} className="input min-w-0 flex-1" />
      <button type="button" disabled={!ok || busy} onClick={save} className="btn btn-theme shrink-0 !px-5">Save</button></div>
    {sentTo && <div className="flex gap-2"><input aria-label="Code from the email" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" className="input min-w-0 flex-1" /><button type="button" disabled={!code || busy} onClick={confirm} className="btn btn-theme shrink-0 !px-5">Confirm</button></div>}
    {msg && <p role="status" className="text-sm font-bold text-muted">{msg}</p>}</div>);
}
