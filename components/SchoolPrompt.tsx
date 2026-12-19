"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SchoolPicker, schoolValue } from "@/components/SchoolPicker";

/** Asks people who have not told us their school yet. Shows once per visit; "Later" hides it until the next visit. */
export function SchoolPrompt() {
  const [open, setOpen] = useState(false); const [school, setSchool] = useState(""); const [other, setOther] = useState(""); const [show, setShow] = useState(true); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  useEffect(() => {
    try { if (sessionStorage.getItem("xs-school-later")) return; } catch { /* ignore */ }
    const t = setTimeout(() => { supabaseBrowser().rpc("my_school").then(({ data }) => { const d = data as { school: string | null } | null; if (d && !d.school) setOpen(true); }); }, 1500);
    return () => clearTimeout(t);
  }, []);
  if (!open) return null;
  const v = schoolValue(school, other);
  const save = async () => { setBusy(true); setErr(""); const { data } = await supabaseBrowser().rpc("set_school", { p_school: v, p_show: show }); setBusy(false); if ((data as { ok?: boolean } | null)?.ok) { setOpen(false); window.dispatchEvent(new Event("xs-school")); } else setErr("Could not save. Try again."); };
  return createPortal(<div className="confirm-back" role="dialog" aria-modal="true" aria-label="Your school">
    <div className="confirm-sheet" style={{ justifyItems: "stretch", textAlign: "left" }}>
      <h2 className="text-2xl text-center">Which school are you from?</h2>
      <p className="text-center font-semibold text-muted text-sm">This helps us see which schools are using Xenia Sprint.</p>
      <SchoolPicker school={school} other={other} show={show} onSchool={setSchool} onOther={setOther} onShow={setShow} />
      {err && <p role="alert" className="font-bold text-bad text-center">{err}</p>}
      <button type="button" disabled={busy || v.length < 2} onClick={save} className="w-full rounded-2xl min-h-14 font-black text-white disabled:opacity-50" style={{ background: "var(--color-ok)", boxShadow: "0 4px 0 color-mix(in srgb, var(--color-ok) 70%, black)" }}>{busy ? "..." : "Save"}</button>
      <button type="button" onClick={() => { try { sessionStorage.setItem("xs-school-later", "1"); } catch { /* ignore */ } setOpen(false); }} className="w-full min-h-11 font-black text-muted">Later</button>
    </div></div>, document.body);
}
