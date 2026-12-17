"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { classUpdateAction, classSetCodeAction, classRemoveMemberAction, answerRequestAction } from "@/app/(app)/actions";

export type Detail = { id: string; name: string; join_mode: "open" | "approval"; owner_id: string; code: string | null; members: { id: string; name: string; xp: number }[]; requests: { id: string; name: string }[] };

export function ClassManager({ d }: { d: Detail }) {
  const router = useRouter();
  const [name, setName] = useState(d.name);
  const [code, setCode] = useState(d.code ?? "");
  const [approval, setApproval] = useState(d.join_mode === "approval");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [pending, start] = useTransition();
  const run = (f: () => Promise<{ ok?: boolean; error?: string }>, ok: string) => start(async () => { const r = await f(); setMsg(r.ok ? { ok: true, t: ok } : { ok: false, t: r.error ?? "Something went wrong." }); if (r.ok) router.refresh(); });
  return (<div className="space-y-3">
    <section className="card space-y-3">
      <h2 className="text-lg font-black">Class details</h2>
      <label className="block text-sm font-black">Name<input className="input mt-1" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
      <label className="flex items-start gap-3 text-sm font-bold"><input type="checkbox" className="mt-1 h-5 w-5 accent-[#6A3DE0]" checked={approval} onChange={(e) => setApproval(e.target.checked)} /><span>I approve every request to join</span></label>
      <button className="btn btn-gold w-full" disabled={pending} onClick={() => run(() => classUpdateAction(d.id, name, approval), "Saved.")}>Save</button>
      <label className="block text-sm font-black">Class code<input className="input mt-1 uppercase tracking-widest" value={code} maxLength={20} onChange={(e) => setCode(e.target.value)} autoComplete="off" /></label>
      <button className="btn w-full" disabled={pending} onClick={() => run(() => classSetCodeAction(d.id, code), "Code changed. The old code no longer works.")}>Change code</button>
      {msg && <p role="status" className={`text-sm font-bold ${msg.ok ? "text-ok" : "text-bad"}`}>{msg.t}</p>}
    </section>
    {d.requests.length > 0 && <section className="card space-y-2"><h2 className="text-lg font-black">Requests ({d.requests.length})</h2>
      {d.requests.map((r) => <div key={r.id} className="flex items-center gap-2"><span className="flex-1 font-bold">{r.name}</span>
        <button className="btn !py-1.5 !px-3 text-sm" disabled={pending} onClick={() => run(() => answerRequestAction(r.id, false), "Declined.")}>Decline</button>
        <button className="btn btn-gold !py-1.5 !px-3 text-sm" disabled={pending} onClick={() => run(() => answerRequestAction(r.id, true), "Accepted.")}>Accept</button></div>)}</section>}
    <section className="card space-y-2"><h2 className="text-lg font-black">Members ({d.members.length})</h2>
      <ul className="divide-y divide-line">{d.members.map((m) => <li key={m.id} className="flex items-center gap-2 py-2"><span className="flex-1 min-w-0"><span className="block font-bold truncate">{m.name}{m.id === d.owner_id ? " (owner)" : ""}</span><span className="block text-xs font-semibold text-muted">{m.xp} XP</span></span>
        {m.id !== d.owner_id && <button className="text-sm font-black text-bad" disabled={pending} onClick={() => { if (confirm(`Remove ${m.name} from the class?`)) run(() => classRemoveMemberAction(d.id, m.id), "Removed."); }}>Remove</button>}</li>)}</ul></section>
  </div>);
}
