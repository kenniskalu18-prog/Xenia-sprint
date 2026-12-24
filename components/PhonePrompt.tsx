"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Asks people who signed up without a phone number. Shows once per visit until they add one, and waits for any other sheet to close first. */
export function PhonePrompt() {
  const [open, setOpen] = useState(false); const [phone, setPhone] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => {
    try { if (sessionStorage.getItem("xs-phone-later")) return; } catch { /* ignore */ }
    let wait: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(() => { void supabaseBrowser().rpc("has_phone").then(({ data }) => {
      if (data !== false) return;
      wait = setInterval(() => { if (!document.querySelector(".confirm-back")) { clearInterval(wait); setOpen(true); } }, 1000);
    }); }, 3000);
    return () => { clearTimeout(t); clearInterval(wait); };
  }, []);
  if (!open) return null;
  const ok = /^\+?\d{10,15}$/.test(phone.replace(/[\s().-]/g, ""));
  const save = async () => { setBusy(true); setErr(""); const { data } = await supabaseBrowser().rpc("set_phone", { p_phone: phone }); setBusy(false); if (data === true) setOpen(false); else setErr("Could not save. Check the number and try again."); };
  return createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Your phone number">
    <div className="confirm-sheet" style={{ justifyItems: "stretch", textAlign: "left" }}>
      <h2 className="text-2xl text-center">Add your phone number</h2>
      <p className="text-center font-semibold text-muted text-sm">So we can reach you when you win a prize. Only Xenia Sprint admins can see it.</p>
      <input className="input w-full" type="tel" inputMode="tel" autoComplete="tel" placeholder="08012345678" aria-label="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
      {err && <p role="alert" className="font-bold text-bad text-center">{err}</p>}
      <button type="button" disabled={busy || !ok} onClick={save} className="w-full rounded-2xl min-h-14 font-black text-white disabled:opacity-50" style={{ background: "var(--color-ok)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-ok) 70%, black)" }}>{busy ? "..." : "Save"}</button>
      <button type="button" onClick={() => { try { sessionStorage.setItem("xs-phone-later", "1"); } catch { /* ignore */ } setOpen(false); }} className="w-full min-h-11 font-black text-muted">Later</button>
    </div></div>, document.body);
}
