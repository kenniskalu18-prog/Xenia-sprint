"use client";
import { LeagueShield } from "@/components/LeagueShield";
import { LEAGUES } from "@/lib/league";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { StatusAvatar } from "@/components/StatusBadge";
import { ClassLogo } from "@/components/ClassManager";
import { Medal } from "@/components/LeagueBoard";

type Cls = { id: string; name: string; avatar?: string | null; members: number; active: boolean; owner?: boolean };
type Row = { rank: number; name: string; username?: string | null; avatar: string | null; xp: number; is_me: boolean; status?: string | null; school?: string | null; tier?: number | null };

/** Your classes at the top, and the standings of the one you pick, drawn exactly like the General board. */
export function ClassBoardView() {
  const router = useRouter();
  const sb = supabaseBrowser();
  const [classes, setClasses] = useState<Cls[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [cap, setCap] = useState(15);

  const load = useCallback((id: string) => { setRows(null); setCap(15); sb.rpc("class_board", { p_cohort: id }).then((r) => setRows((r.data ?? []) as Row[])); }, [sb]);
  const selRef = useRef<string | null>(null);
  useEffect(() => { selRef.current = sel; }, [sel]);
  // Reads your classes again whenever you create or join one, return to the app, or every 15 seconds, so counts and new classes are never stale.
  useEffect(() => {
    const read = () => sb.rpc("my_classes").then((r) => { const l = (r.data ?? []) as Cls[]; setClasses(l); setSel((cur) => (cur && l.some((c) => c.id === cur) ? cur : (l.find((c) => c.active) ?? l[0])?.id ?? null)); });
    read();
    const onNew = () => { read(); if (selRef.current) load(selRef.current); router.refresh(); };
    const vis = () => { if (document.visibilityState === "visible") read(); };
    window.addEventListener("xs-classes", onNew); document.addEventListener("visibilitychange", vis);
    const t = setInterval(vis, 15000);
    return () => { window.removeEventListener("xs-classes", onNew); document.removeEventListener("visibilitychange", vis); clearInterval(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sb]);
  useEffect(() => { if (sel) load(sel); }, [sel, load]);
  const choose = (id: string) => { setSel(id); sb.rpc("switch_class", { p_cohort: id }).then(() => router.refresh()); };

  if (!classes) return <div className="skel h-40" />;
  const n = rows?.length ?? 0;
  return (<div className="space-y-4">
    {classes.length > 1 && <ul className="space-y-2" aria-label="Your classes">{classes.map((c) => {
      const on = c.id === sel; return (<li key={c.id}><button type="button" onClick={() => choose(c.id)} aria-pressed={on} className="w-full flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left"
        style={on ? { borderColor: "color-mix(in srgb, var(--color-info) 55%, transparent)", background: "color-mix(in srgb, var(--color-info) 10%, transparent)" } : { borderColor: "var(--color-line)" }}>
        <ClassLogo avatar={c.avatar ?? null} name={c.name} size={40} /><span className="min-w-0 flex-1"><span className="block font-black truncate">{c.name}</span><span className="block text-xs font-bold text-muted">{c.members} member{c.members === 1 ? "" : "s"}</span></span>
        {on && <span className="rounded-full px-2.5 py-1 text-[11px] font-black text-white" style={{ background: "var(--color-info)" }}>VIEWING</span>}</button></li>); })}</ul>}
    {(() => { const c = classes.find((x) => x.id === sel) ?? classes[0]; return c ? (<div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3 min-w-0"><ClassLogo avatar={c.avatar ?? null} name={c.name} size={44} /><h2 className="text-2xl min-w-0 truncate">{c.name}</h2></div>
      {c.owner && <Link href={`/class?c=${c.id}`} aria-label="Manage this class" className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-line bg-paper px-3 py-1.5 text-xs font-black uppercase tracking-wide text-ink active:translate-y-0.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="3" /><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.100a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.1a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z" /></svg>Manage</Link>}</div>) : null; })()}
    {sel && <ol className="-mx-1" aria-label="Class standings">
      {!rows && <li><div className="skel h-48" /></li>}
      {rows?.slice(0, cap).map((r) => (<li key={r.rank}>
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer active:scale-[.99] transition-transform" role="link" tabIndex={0} aria-label={`Open ${r.is_me ? "your" : r.name + "'s"} profile`}
          onClick={() => router.push(r.is_me ? "/profile" : `/u/${r.username}`)} onKeyDown={(e) => { if (e.key === "Enter") router.push(r.is_me ? "/profile" : `/u/${r.username}`); }}
          style={r.is_me ? { background: "color-mix(in srgb, var(--color-info) 16%, transparent)", boxShadow: "inset 0 0 0 2px color-mix(in srgb, var(--color-info) 45%, transparent)" } : undefined}>
          <span className="w-9 grid place-items-center shrink-0">{r.rank <= 3 ? <Medal rank={r.rank} /> : <span className="font-black text-muted">{r.rank}</span>}</span>
          <StatusAvatar avatar={r.avatar} name={r.name} status={r.status} size={48} />
          <span className="flex-1 min-w-0"><span className="flex items-center gap-1.5 min-w-0"><span className="truncate font-black">{r.name}{r.is_me ? " (you)" : ""}</span>{r.tier != null && LEAGUES[r.tier] && <span className="shrink-0 -mt-0.5" title={`${LEAGUES[r.tier].name} league`}><LeagueShield league={LEAGUES[r.tier]} size={20} /></span>}</span>{r.school && <span className="block truncate text-[11px] font-bold leading-tight text-muted">{r.school}</span>}</span>
          <span className="font-black tabular-nums text-muted">{r.xp} XP</span>
        </div></li>))}
    </ol>}
    {n > cap && <button type="button" className="btn w-full" onClick={() => setCap((c) => c + 15)}>Show 15 more ({n - cap} left)</button>}
  </div>);
}
