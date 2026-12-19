"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { StatusAvatar } from "@/components/StatusBadge";
import { ClassLogo } from "@/components/ClassManager";
import { Medal } from "@/components/LeagueBoard";

type Cls = { id: string; name: string; members: number; active: boolean };
type Row = { rank: number; name: string; username?: string | null; avatar: string | null; xp: number; is_me: boolean; status?: string | null };

/** Your classes at the top, and the standings of the one you pick, drawn exactly like the General board. */
export function ClassBoardView() {
  const router = useRouter();
  const sb = supabaseBrowser();
  const [classes, setClasses] = useState<Cls[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [cap, setCap] = useState(15);

  useEffect(() => { sb.rpc("my_classes").then((r) => { const l = (r.data ?? []) as Cls[]; setClasses(l); setSel((l.find((c) => c.active) ?? l[0])?.id ?? null); }); }, [sb]);
  const load = useCallback((id: string) => { setRows(null); setCap(15); sb.rpc("class_board", { p_cohort: id }).then((r) => setRows((r.data ?? []) as Row[])); }, [sb]);
  useEffect(() => { if (sel) load(sel); }, [sel, load]);
  const choose = (id: string) => { setSel(id); sb.rpc("switch_class", { p_cohort: id }).then(() => router.refresh()); };

  if (!classes) return <div className="skel h-40" />;
  const n = rows?.length ?? 0;
  return (<div className="space-y-4">
    {classes.length > 1 && <ul className="space-y-2" aria-label="Your classes">{classes.map((c) => {
      const on = c.id === sel; return (<li key={c.id}><button type="button" onClick={() => choose(c.id)} aria-pressed={on} className="w-full flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left"
        style={on ? { borderColor: "color-mix(in srgb, var(--color-info) 55%, transparent)", background: "color-mix(in srgb, var(--color-info) 10%, transparent)" } : { borderColor: "var(--color-line)" }}>
        <ClassLogo avatar={null} name={c.name} size={40} /><span className="min-w-0 flex-1"><span className="block font-black truncate">{c.name}</span><span className="block text-xs font-bold text-muted">{c.members} member{c.members === 1 ? "" : "s"}</span></span>
        {on && <span className="rounded-full px-2.5 py-1 text-[11px] font-black text-white" style={{ background: "var(--color-info)" }}>VIEWING</span>}</button></li>); })}</ul>}
    {classes.length === 1 && <h2 className="text-2xl">{classes[0].name}</h2>}
    {sel && <ol className="-mx-1" aria-label="Class standings">
      {!rows && <li><div className="skel h-48" /></li>}
      {rows?.slice(0, cap).map((r) => (<li key={r.rank}>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer active:scale-[.99] transition-transform" role="link" tabIndex={0} aria-label={`Open ${r.is_me ? "your" : r.name + "'s"} profile`}
          onClick={() => router.push(r.is_me ? "/profile" : `/u/${r.username}`)} onKeyDown={(e) => { if (e.key === "Enter") router.push(r.is_me ? "/profile" : `/u/${r.username}`); }}
          style={r.is_me ? { background: "color-mix(in srgb, var(--color-info) 16%, transparent)", boxShadow: "inset 0 0 0 2px color-mix(in srgb, var(--color-info) 45%, transparent)" } : undefined}>
          <span className="w-9 grid place-items-center shrink-0">{r.rank <= 3 ? <Medal rank={r.rank} /> : <span className="font-black text-muted">{r.rank}</span>}</span>
          <StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} />
          <span className="flex-1 min-w-0 truncate font-black">{r.name}{r.is_me ? " (you)" : ""}</span>
          <span className="font-black tabular-nums text-muted">{r.xp} XP</span>
        </div></li>))}
    </ol>}
    {n > cap && <button type="button" className="btn w-full" onClick={() => setCap((c) => c + 15)}>Show 15 more ({n - cap} left)</button>}
  </div>);
}
