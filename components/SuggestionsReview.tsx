"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export type Item = { id: string; module: string | null; stem: string; opts: string[]; ans: number; ex: string; by: string; at: string; lesson: string | null; lesson_title: string | null };
export type Les = { id: string; title: string; module: string };

/** Staff pick which suggested questions go into the shared question bank. Each question arrives already sorted into a module and topic. */
export function SuggestionsReview({ items }: { items: Item[]; lessons?: Les[] }) {
  const router = useRouter(); const sb = supabaseBrowser();
  const [pick, setPick] = useState<Set<string>>(new Set()), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const groups = useMemo(() => { const m = new Map<string, Item[]>(); items.forEach((i) => { const k = `${i.module ?? "No module"} · ${i.lesson_title ?? "No topic"}`; m.set(k, [...(m.get(k) ?? []), i]); }); return [...m.entries()]; }, [items]);
  const toggle = (id: string) => setPick((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const decide = async (ids: string[], approve: boolean) => {
    if (!ids.length) return;
    setBusy(true); setMsg("");
    const { data, error } = await sb.rpc("admin_submission_decide", { p_ids: ids, p_approve: approve, p_lesson: null });
    setBusy(false);
    if (error) { setMsg(error.message); return; }
    setMsg(approve ? `${data as number} added to the question bank.` : "Rejected."); setPick(new Set()); router.refresh();
  };
  if (!items.length) return <p className="card text-muted font-bold">Nothing waiting. Suggestions from students will show up here.</p>;
  return (<div className="space-y-6">
    <div className="card flex flex-wrap items-center gap-2"><span className="flex-1 text-sm font-black text-muted">{items.length} waiting, all topics</span>
      <button type="button" disabled={busy} className="btn btn-theme !min-h-11" onClick={() => { if (confirm(`Add all ${items.length} questions to the question bank?`)) decide(items.map((i) => i.id), true); }}>Add all</button>
      <button type="button" disabled={busy} className="btn !min-h-11" onClick={() => { if (confirm(`Reject all ${items.length} questions?`)) decide(items.map((i) => i.id), false); }}>Reject all</button></div>
    {msg && <p className="text-sm font-black text-info" role="status">{msg}</p>}
    {groups.map(([name, list]) => { const ids = list.filter((i) => pick.has(i.id)).map((i) => i.id); return (
      <section key={name} className="card space-y-3" aria-label={name}>
        <div className="flex flex-wrap items-center gap-2 justify-between"><h2 className="text-base font-black">{name} <span className="text-muted text-sm">{list.length}</span></h2>
          <button type="button" className="px-3 py-1.5 rounded-full border-2 border-line font-black text-xs" onClick={() => setPick((s) => { const x = new Set(s); const all = list.every((i) => x.has(i.id)); list.forEach((i) => all ? x.delete(i.id) : x.add(i.id)); return x; })}>{list.every((i) => pick.has(i.id)) ? "Clear" : "Select all"}</button></div>
        <ul className="divide-y divide-line">{list.map((i) => (<li key={i.id}><label className="flex items-start gap-3 py-3 cursor-pointer"><input type="checkbox" checked={pick.has(i.id)} onChange={() => toggle(i.id)} className="size-5 mt-1 shrink-0" aria-label="Select question" />
          <span className="min-w-0 space-y-1"><span className="block font-black leading-snug">{i.stem}</span>
            <span className="block text-sm font-semibold">{i.opts.map((o, k) => <span key={k} className={`block ${k === i.ans ? "text-ok-dark font-black" : "text-muted"}`}>{String.fromCharCode(65 + k)}. {o}{k === i.ans ? "  (answer)" : ""}</span>)}</span>
            {i.ex && <span className="block text-xs font-semibold text-muted">{i.ex}</span>}
            <span className="block text-xs font-bold text-muted">From {i.by}</span></span></label></li>))}</ul>
        <div className="flex gap-2">
          <button type="button" disabled={busy || !ids.length} className="btn btn-theme flex-1" onClick={() => decide(ids, true)}>Add {ids.length || ""} to bank</button>
          <button type="button" disabled={busy || !ids.length} className="btn" onClick={() => decide(ids, false)}>Reject</button></div>
      </section>); })}
  </div>);
}
