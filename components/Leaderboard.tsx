"use client";
import { useEffect, useRef, useState } from "react";
import { Bee } from "@/components/Bee";
import { Avatar } from "@/components/Avatar";
import { themeFor } from "@/lib/theme";
import { supabaseBrowser } from "@/lib/supabase/client";
import { LeagueCard } from "@/components/LeagueCard";

export type LbRow = { rank: number; display_name: string; avatar: string; xp: number; accuracy: number; is_me: boolean };
type Course = { id: string; slug: string; title: string };
type Mod = { id: string; title: string; code: string; course_id: string };
type Sel = { scope: "week" | "all"; course: string | null; module: string | null };
const key = (s: Sel) => `${s.scope}|${s.course ?? ""}|${s.module ?? ""}`;

export function Leaderboard({ totalXp, idle = 0, courses, modules, initial }: { totalXp: number; idle?: number; courses: Course[]; modules: Mod[]; initial: Sel & { rows: LbRow[] } }) {
  const [sel, setSel] = useState<Sel>({ scope: initial.scope, course: initial.course, module: initial.module });
  const cache = useRef(new Map<string, LbRow[]>([[key(initial), initial.rows]]));
  const [rows, setRows] = useState<LbRow[]>(initial.rows);
  const [busy, setBusy] = useState(false);
  const sb = useRef<ReturnType<typeof supabaseBrowser> | null>(null);

  const load = async (s: Sel) => {
    const k = key(s); const hit = cache.current.get(k);
    if (hit) return hit;
    sb.current ??= supabaseBrowser();
    const { data } = await sb.current.rpc("leaderboard", { p_scope: s.scope, p_course: s.course, p_module: s.module });
    const r = (data ?? []) as LbRow[]; cache.current.set(k, r); return r;
  };
  const pick = async (next: Sel) => {
    setSel(next); history.replaceState(null, "", `/compete?${new URLSearchParams(Object.entries({ scope: next.scope, ...(next.course ? { course: next.course } : {}), ...(next.module ? { module: next.module } : {}) }))}`);
    const hit = cache.current.get(key(next));
    if (hit) { setRows(hit); return; }
    setBusy(true); const r = await load(next); setRows(r); setBusy(false);
  };
  // warm the other period so the toggle is instant
  useEffect(() => { void load({ ...sel, scope: sel.scope === "week" ? "all" : "week" }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sel.course, sel.module]);

  const cur = courses.find((c) => c.id === sel.course) ?? null;
  const mods = modules.filter((m) => m.course_id === sel.course);
  const top = rows.slice(0, 3), rest = rows.slice(3);
  const order = [top[1], top[0], top[2]];
  const maxXp = Math.max(1, ...rows.map((r) => r.xp));
  const me = rows.find((r) => r.is_me);
  const short = (t: string) => t.replace(/^(\w{4}).*/, "$1");

  return (
    <div className="max-w-xl mx-auto space-y-4 themed" style={themeFor(cur?.slug)}>
      <header className="lb-hero">
        <div className="relative"><h1 className="text-2xl text-white">Leaderboard</h1>
          <p className="text-sm font-bold text-white/85">{sel.scope === "week" ? "Resets Monday 00:00 (Lagos)" : "Lifetime XP"} · your class</p>
          {me && <p className="mt-2 inline-flex rounded-full bg-white/20 px-3 py-1 text-sm font-black text-white">You are #{me.rank} · {me.xp} XP</p>}</div>
        <span className="mascot3d"><span className="m-body"><Bee pose="congrats" size={112} /></span></span>
      </header>

      <LeagueCard xp={totalXp} idle={idle} />

      <div className="seg" role="tablist" aria-label="Period">
        {(["week", "all"] as const).map((p) => <button key={p} type="button" role="tab" aria-selected={sel.scope === p} className={sel.scope === p ? "on" : ""} onClick={() => pick({ ...sel, scope: p })}>{p === "week" ? "This week" : "All time"}</button>)}
      </div>

      <div className="seg seg4" role="tablist" aria-label="Subject">
        <button type="button" role="tab" aria-selected={!sel.course} className={!sel.course ? "on" : ""} onClick={() => pick({ ...sel, course: null, module: null })}>Overall</button>
        {courses.map((c) => <button key={c.id} type="button" role="tab" aria-selected={sel.course === c.id} className={sel.course === c.id ? "on" : ""} style={themeFor(c.slug)} onClick={() => pick({ ...sel, course: c.id, module: null })}>{c.slug === "biochemistry" ? "Biochem" : short(c.title) === "Anat" ? "Anatomy" : c.title.slice(0, 9)}</button>)}
      </div>
      {mods.length > 0 && <div className="pillrow sm" role="group" aria-label="Module">
        <button type="button" className={`pill ${!sel.module ? "on" : ""}`} onClick={() => pick({ ...sel, module: null })}>All</button>
        {mods.map((m) => <button type="button" key={m.id} className={`pill ${sel.module === m.id ? "on" : ""}`} onClick={() => pick({ ...sel, module: m.id })}>{m.code || m.title}</button>)}</div>}

      <div className={busy ? "opacity-50 transition-opacity" : "transition-opacity"} aria-busy={busy}>
        {rows.length === 0 ? (
          <section className="card text-center py-8 space-y-2"><Bee pose="sprint" size={110} /><p className="text-muted font-bold">No XP yet for this period. Be the first on the board!</p></section>
        ) : (<>
          <section aria-label="Top three" className="podium">
            {order.map((r, i) => r ? (
              <div key={r.rank} className={`pod pod-${r.rank}`} style={{ ["--d" as string]: `${i * -0.8}s` }}>
                <div className="pod-av"><Avatar avatar={r.avatar} name={r.display_name} size={r.rank === 1 ? 84 : 66} live={r.is_me || r.rank === 1} crown={r.rank === 1} /></div>
                <div className="pod-name">{r.display_name}{r.is_me ? " (you)" : ""}</div>
                <div className="pod-xp">{r.xp} XP</div>
                <div className="pod-step"><span>{r.rank}</span></div>
              </div>) : <div key={`e${i}`} className="pod" />)}
          </section>
          {rest.length > 0 && <ol className="space-y-2.5 mt-4" aria-label="Rankings">
            {rest.map((r) => (
              <li key={r.rank} className={`lb-row ${r.is_me ? "me" : ""}`}>
                <span className="lb-rank">{r.rank}</span>
                <Avatar avatar={r.avatar} name={r.display_name} size={46} live={r.is_me} />
                <span className="flex-1 min-w-0">
                  <span className="block truncate font-extrabold">{r.display_name}{r.is_me ? " (you)" : ""}</span>
                  <span className="lb-bar" aria-hidden><span style={{ width: `${Math.max(6, (r.xp / maxXp) * 100)}%` }} /></span>
                  <span className="text-[11px] font-bold text-muted">{r.accuracy}% accuracy</span>
                </span>
                <span className="lb-xp">{r.xp}<small>XP</small></span>
              </li>))}
          </ol>}
        </>)}
      </div>
      <details className="card text-sm"><summary className="font-black cursor-pointer">How ranking works</summary>
        <p className="mt-2 font-semibold">Ranked by XP. Ties are broken by quiz accuracy, then by who reached their XP first. XP rewards learning; it is not an exam score. You can hide yourself from boards in Profile.</p></details>
    </div>);
}
