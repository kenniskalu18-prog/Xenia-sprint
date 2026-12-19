"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { SCHOOLS } from "@/lib/schools";
import { SchoolPicker, schoolValue } from "@/components/SchoolPicker";

/** Change your school and whether it shows under your name on leaderboards. */
export function SchoolSetting() {
  const [school, setSchool] = useState(""); const [other, setOther] = useState(""); const [show, setShow] = useState(true); const [msg, setMsg] = useState(""); const [ready, setReady] = useState(false);
  useEffect(() => { supabaseBrowser().rpc("my_school").then(({ data }) => { const d = data as { school: string | null; show: boolean } | null; if (d) { const known = (SCHOOLS as readonly string[]).includes(d.school ?? ""); setSchool(d.school ? (known ? d.school : "Other") : ""); setOther(d.school && !known ? d.school : ""); setShow(d.show); } setReady(true); }); }, []);
  const save = async () => { const { data } = await supabaseBrowser().rpc("set_school", { p_school: schoolValue(school, other), p_show: show }); setMsg((data as { ok?: boolean } | null)?.ok ? "Saved" : "Could not save"); };
  if (!ready) return null;
  return (<div className="space-y-3"><p className="font-black">Your school</p><SchoolPicker school={school} other={other} show={show} onSchool={setSchool} onOther={setOther} onShow={setShow} />
    <button type="button" onClick={save} className="btn btn-info w-full">Save</button>{msg && <p role="status" className="text-sm font-black text-muted text-center">{msg}</p>}</div>);
}
