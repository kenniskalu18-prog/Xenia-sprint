"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { ClassLogo } from "@/components/ClassManager";
import { Avatar } from "@/components/Avatar";
import { classRemoveMemberAction, classDeleteAction } from "@/app/(app)/actions";

type C = { id: string; name: string; avatar: string | null; owner: string | null; code: string | null; members: number; join_mode: string };
type M = { id: string; name: string; avatar: string | null; xp: number; owner: boolean; admin: boolean };

/** Super admin: every class, with the power to take someone out of it. */
export function AdminClasses() {
  const sb = supabaseBrowser();
  const [list, setList] = useState<C[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [members, setMembers] = useState<M[] | null>(null);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");
  const reload = () => sb.rpc("admin_classes").then((r) => setList((r.data ?? []) as C[]));
  useEffect(() => { reload(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const show = async (id: string) => { if (open === id) { setOpen(null); return; } setOpen(id); setMembers(null); const r = await sb.rpc("class_detail", { p_cohort: id }); setMembers(((r.data as { members: M[] } | null)?.members ?? [])); };
  const remove = async (c: C, m: M) => { if (!confirm(`Remove ${m.name} from ${c.name}?`)) return; const r = await classRemoveMemberAction(c.id, m.id); setMsg(r.ok ? `${m.name} was removed from ${c.name}.` : r.error ?? "Could not remove."); if (r.ok) { setMembers((x) => x?.filter((y) => y.id !== m.id) ?? null); reload(); } };
  if (!list) return <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="skel h-16" />)}</div>;
  const f = list.filter((c) => !q.trim() || `${c.name} ${c.owner ?? ""} ${c.code ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (<div className="space-y-3">
    <input className="input w-full" type="search" placeholder="Search classes, owners or codes" value={q} onChange={(e) => setQ(e.target.value)} />
    {msg && <p className="card !py-2 text-sm font-bold" role="status">{msg}</p>}
    <ul className="space-y-2">{f.map((c) => (<li key={c.id} className="rounded-2xl border-2 border-line bg-paper overflow-hidden">
      <button type="button" onClick={() => show(c.id)} className="w-full flex items-center gap-3 p-3 text-left" aria-expanded={open === c.id}>
        <ClassLogo avatar={c.avatar} name={c.name} size={48} />
        <span className="min-w-0 flex-1"><span className="block font-black truncate">{c.name}</span><span className="block text-xs font-semibold text-muted truncate">{c.members} member{c.members === 1 ? "" : "s"} · owner {c.owner ?? "unknown"} · code {c.code ?? "none"}</span></span>
        <span className="text-muted font-black" aria-hidden>{open === c.id ? "−" : "+"}</span></button>
      {open === c.id && <div className="border-t-2 border-line p-3 space-y-2">
        {!members && <div className="skel h-12" />}
        {members?.map((m) => (<div key={m.id} className="flex items-center gap-3"><Avatar avatar={m.avatar} name={m.name} size={40} /><span className="min-w-0 flex-1"><span className="block font-black truncate">{m.name}</span><span className="block text-xs font-semibold text-muted">{m.xp} XP{m.owner ? " · owner" : m.admin ? " · admin" : ""}</span></span>
          {!m.owner && <button type="button" className="rounded-xl border-2 border-line px-3 py-1.5 text-xs font-black text-bad" onClick={() => remove(c, m)}>Remove</button>}</div>))}
        {members && !members.length && <p className="text-sm font-bold text-muted">No members.</p>}
        <button type="button" className="w-full pt-1 text-xs font-black text-muted underline" onClick={async () => { const pw = prompt(`Delete ${c.name} for everyone? Enter your password to confirm.`); if (!pw) return; const r = await classDeleteAction(c.id, pw); setMsg(r.ok ? `${c.name} was deleted.` : r.error ?? "Could not delete."); if (r.ok) { setOpen(null); reload(); } }}>Delete this class</button>
      </div>}
    </li>))}</ul>
    {!f.length && <p className="card text-center font-bold text-muted">No classes.</p>}
  </div>);
}
