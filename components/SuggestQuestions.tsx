"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { GenQ } from "@/lib/textQuiz";

type St = { pending: number; approved: number; rejected: number; ids: string[] };

/** Send every question in a set to the admins. They read them and choose which go into the shared question bank. */
export function SuggestQuestions({ setId, qs }: { setId: string; qs: GenQ[] }) {
  const sb = supabaseBrowser();
  const [st, setSt] = useState<St | null>(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const load = async () => { const { data } = await sb.rpc("question_submit_status", { p_set: setId }); setSt(data as St); };
  useEffect(() => { void load(); }, [setId]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = qs.length - (st?.ids.length ?? 0);
  const send = async () => {
    setBusy(true); setMsg("");
    const { data, error } = await sb.rpc("question_submit", { p_set: setId, p_ids: null });
    setBusy(false);
    if (error) { setMsg("Could not send. Try again."); return; }
    setMsg(`${data as number} question${data === 1 ? "" : "s"} sent. The admins have been told.`); void load();
  };
  return (<div className="space-y-4">
    <p className="font-semibold text-muted">Send this set to the admins. They read the questions and choose which ones are added to the app question bank for everyone to practise. Nothing is added without a review.</p>
    {st && (st.pending + st.approved + st.rejected > 0) && <p className="rounded-2xl bg-snow p-3 text-sm font-bold">Sent so far: {st.pending} waiting, {st.approved} added, {st.rejected} not added.</p>}
    {left <= 0 ? <p className="text-sm font-bold text-muted">Every question in this set has been sent.</p>
      : <button type="button" disabled={busy} className="btn btn-theme w-full !min-h-14 !text-base" onClick={send}>{busy ? "Sending…" : `SEND ${left} QUESTION${left === 1 ? "" : "S"} FOR REVIEW`}</button>}
    {msg && <p className="text-sm font-black text-info text-center" role="status">{msg}</p>}
  </div>);
}
