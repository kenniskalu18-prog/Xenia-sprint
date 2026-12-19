"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { Icon } from "@/components/Icons";

/** @username with a pencil. Letters, numbers and underscores, 3 to 20 characters, unique. */
export function UsernameEditor({ initial }: { initial: string }) {
  const [u, setU] = useState(initial); const [edit, setEdit] = useState(false); const [v, setV] = useState(initial); const [err, setErr] = useState("");
  const save = async () => {
    const { data } = await supabaseBrowser().rpc("set_username", { p: v }); const d = data as { ok: boolean; username?: string; why?: string } | null;
    if (d?.ok) { setU(d.username!); setEdit(false); setErr(""); } else setErr(d?.why === "taken" ? "That username is taken." : "Use 3 to 20 letters, numbers or underscores.");
  };
  if (!edit) return <button type="button" onClick={() => { setV(u); setEdit(true); }} className="inline-flex items-center gap-1.5 font-bold text-muted" aria-label="Change username">@{u}<Icon name="camera" size={0} /><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 20h4L20 8l-4-4L4 16z" /></svg></button>;
  return (<div className="space-y-1"><div className="flex items-center justify-center gap-2"><span className="font-bold text-muted">@</span>
    <input value={v} onChange={(e) => setV(e.target.value.toLowerCase())} maxLength={20} autoFocus aria-label="Username" className="border-b-2 border-line bg-transparent font-bold outline-none w-40 text-center" />
    <button type="button" className="btn btn-theme !min-h-9 !py-1 !px-3" onClick={save} aria-label="Save username"><Icon name="check" size={18} /></button>
    <button type="button" className="btn !min-h-9 !py-1 !px-3" onClick={() => { setEdit(false); setErr(""); }} aria-label="Cancel"><Icon name="close" size={18} /></button></div>
    {err && <p className="text-xs font-bold text-bad">{err}</p>}</div>);
}
