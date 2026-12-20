"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { GenQ } from "@/lib/textQuiz";

type St = { pending: number; approved: number; rejected: number; ids: string[] };

/** Pick questions from a set to suggest for the shared question bank. Staff review them before anything is added. */
export function SuggestQuestions({ setId, qs }: { setId: string; qs: GenQ[] }) {
  const sb = supabaseBrowser();
  const [st, setSt] = useState<St | null>(null), [pick, setPick] = useState<Set<string>>(new Set()), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const load = async () => { const { data } = await sb.rpc("question_submit_status", { p_set: setId }); setSt(data as St); };
  useEffect(() => { void load(); }, [setId]); // eslint-disable-line react-hooks/exhaustive-deps
  const sent = new Set(st?.ids ?? []);
  const open = qs.filter((q) => !sent.has(q.id));
  const toggle = (id: string) => setPick((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const send = async (ids: string[] | null) => {
    setBusy(true); setMsg("");
    const { data, error } = await sb.rpc("question_submit", { p_set: setId, p_ids: ids });
    setBusy(false);
    if (error) { setMsg("Could not send. Try again."); return; }
    setMsg(`${data as number} question${data === 1 ? "" : "s"} sent to the admins.`); setPick(new Set()); void load();
  };
  return (<div className="space-y-4">
    <p className="font-semibold text-muted">Think some of these questions are good? Send them to the admins. They read each one and choose which are added to the app question bank for everyone to practise. Nothing is added without a review.</p>
    {st && (st.pending + st.approved + st.rejected > 0) && <p className="rounded-2xl bg-snow p-3 text-sm font-bold">Sent so far: {st.pending} waiting, {st.approved} added, {st.rejected} not added.</p>}
    {open.length === 0 ? <p className="text-sm font-bold text-muted">Every question in this set has been sent.</p> : <>
      <div className="flex gap-2 flex-wrap">
        <button type="button" className="px-4 py-2 rounded-full border-2 border-line font-black text-sm" onClick={() => setPick(pick.size === open.length ? new Set() : new Set(open.map((q) => q.id)))}>{pick.size === open.length ? "Clear" : "Select all"}</button>
        <button type="button" disabled={busy} className="px-4 py-2 rounded-full border-2 border-line font-black text-sm" onClick={() => send(null)}>Send all {open.length}</button></div>
      <ul className="divide-y divide-line">{open.map((q) => <li key={q.id}><label className="flex items-start gap-3 py-3 cursor-pointer"><input type="checkbox" checked={pick.has(q.id)} onChange={() => toggle(q.id)} className="size-5 mt-0.5 shrink-0" aria-label="Select question" /><span className="text-sm font-bold leading-snug">{q.stem}</span></label></li>)}</ul>
      <button type="button" disabled={busy || pick.size === 0} className="btn btn-theme w-full !min-h-14 !text-base" onClick={() => send([...pick])}>{busy ? "Sending…" : pick.size ? `SEND ${pick.size} TO THE ADMINS` : "TICK QUESTIONS TO SEND"}</button></>}
    {msg && <p className="text-sm font-black text-info text-center" role="status">{msg}</p>}
  </div>);
}
