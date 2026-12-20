"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Avatar } from "@/components/Avatar";

export type ARow = { avatar?: string | null; id: string; name: string | null; email: string | null; status: string; last_active: string | null; last_ping?: string | null; xp: number; d1: number; d7: number; d30: number };
import { hrs } from "@/lib/hrs";
const ONLINE_MS = 3 * 60 * 1000;
function ago(t: string | null) {
  if (!t) return "never";
  const s = (Date.now() - new Date(t).getTime()) / 1000;
  if (s < 90) return "just now"; if (s < 3600) return `${Math.round(s / 60)} min ago`; if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
}
type Sort = "recent" | "d1" | "d7" | "d30";
export function ActivityList({ rows }: { rows: ARow[] }) {
  const [q, setQ] = useState(""); const [sort, setSort] = useState<Sort>("recent");
  const list = useMemo(() => {
    const w = q.toLowerCase().trim();
    const f = rows.filter((r) => !w || `${r.name ?? ""} ${r.email ?? ""}`.toLowerCase().includes(w));
    return f.sort((a, b) => sort === "recent" ? (new Date(b.last_active ?? 0).getTime() - new Date(a.last_active ?? 0).getTime()) : b[sort] - a[sort]);
  }, [rows, q, sort]);
  return (<section className="space-y-3">
    <input className="input" type="search" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} />
    <div className="flex gap-2 overflow-x-auto">{([["recent", "Last active"], ["d1", "Today"], ["d7", "7 days"], ["d30", "30 days"]] as const).map(([k, l]) => <button key={k} onClick={() => setSort(k)} className={`lib-chip ${sort === k ? "on" : ""}`}>{l}</button>)}</div>
    <div className="card !p-0 divide-y divide-line overflow-hidden">
      <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-4 py-2 text-[11px] font-black uppercase tracking-wider text-muted"><span>Learner</span><span className="w-12 text-right">Today</span><span className="w-12 text-right">7d</span><span className="w-12 text-right">30d</span></div>
      {list.map((r) => (<Link key={r.id} href={`/admin/activity/${r.id}`} className="grid grid-cols-[1fr_auto_auto_auto] gap-3 px-4 py-3 items-center">
        <span className="min-w-0 flex items-center gap-3"><Avatar avatar={r.avatar} name={r.name || r.email || "?"} size={40} /><span className="min-w-0"><span className="block font-black truncate">{r.name || r.email || "No name"}</span><span className="block text-xs text-muted truncate">{r.last_ping && Date.now() - new Date(r.last_ping).getTime() < ONLINE_MS ? <span className="inline-flex items-center gap-1 font-black text-[#1E9E4B]"><span className="size-2 rounded-full bg-[#1E9E4B]" />Online now</span> : ago(r.last_active)}{r.status !== "active" ? ` · ${r.status}` : ""}</span></span></span>
        <span className="w-12 text-right text-sm font-bold">{hrs(r.d1)}</span><span className="w-12 text-right text-sm font-bold">{hrs(r.d7)}</span><span className="w-12 text-right text-sm font-bold">{hrs(r.d30)}</span>
      </Link>))}
      {list.length === 0 && <p className="p-4 text-sm text-muted font-bold">No one matches.</p>}
    </div></section>);
}
