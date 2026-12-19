"use client";
import { useEffect, useState } from "react";
import { LEAGUES, leagueFor, leaguePoints, leagueTarget, IDLE_GRACE } from "@/lib/league";
import { LeagueShield } from "@/components/LeagueShield";
import { supabaseBrowser } from "@/lib/supabase/client";

type Lg = { tier: number; week_xp: number; target: number; rank: number; size: number; ends_at: string; last: { result: "promoted" | "demoted" | "stayed"; from: number; xp: number; rank: number; size: number } | null };
const left = (iso: string) => { const ms = Math.max(0, new Date(iso).getTime() - Date.now()); const d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000); return d > 0 ? `${d}d ${h}h` : `${h}h`; };

/** Your league. Each week you are ranked by XP against the others in your league: everyone who reaches the weekly XP target moves up, and anyone at the very bottom who also misses the earlier target moves down. */
export function LeagueCard({ xp: total, idle = 0 }: { xp: number; idle?: number }) {
  const [lg, setLg] = useState<Lg | null>(null);
  useEffect(() => { let on = true; supabaseBrowser().rpc("league_me").then((r) => { if (on && r.data) setLg(r.data as Lg); }); return () => { on = false; }; }, []);
  if (!lg) return <TierCard xp={total} idle={idle} />;
  const cur = LEAGUES[lg.tier], pct = Math.min(100, Math.round((lg.week_xp / lg.target) * 100)), safe = lg.week_xp >= lg.target;
  const r = lg.last;
  return (
    <section className="league" aria-label="Your league" style={{ ["--lc" as string]: cur.c2, ["--ld" as string]: cur.c3 }}>
      <div className="league-main">
        <div className="league-shield"><LeagueShield league={cur} size={84} /></div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-black uppercase tracking-widest text-muted">Your league · ends in {left(lg.ends_at)}</div>
          <div className="text-2xl font-black leading-tight">{cur.name} League</div>
          <div className="league-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="This week's XP target"><span style={{ width: `${Math.max(pct, 4)}%` }} /></div>
          <div className="text-xs font-bold text-muted mt-1">{lg.week_xp} of {lg.target} XP this week · #{lg.rank} of {lg.size}</div>
          <div className={`text-xs font-black mt-1 ${safe ? "text-ok-dark" : "text-muted"}`}>{safe ? (lg.tier < 9 ? "You have reached the target. You move up when the week ends." : "You have reached the target. Stay on top.") : lg.tier > 0 ? `Earn ${lg.target - lg.week_xp} more XP before the week ends (Sunday midnight) to avoid dropping to ${LEAGUES[lg.tier - 1].name}.` : `Earn ${lg.target - lg.week_xp} more XP before the week ends (Sunday midnight) to move up.`}</div>
        </div>
      </div>
      {r && <div className={`mx-4 mb-3 rounded-2xl px-3 py-2 text-sm font-black ${r.result === "promoted" ? "fb-ok" : r.result === "demoted" ? "fb-bad" : "bg-snow text-ink"}`}>{r.result === "promoted" ? `Last week you moved up to ${LEAGUES[Math.min(9, r.from + 1)].name}.` : r.result === "demoted" ? `Last week you dropped to ${LEAGUES[Math.max(0, r.from - 1)].name}.` : `Last week you stayed in ${LEAGUES[r.from].name}.`} You earned {r.xp} XP and ranked #{r.rank} of {r.size}.</div>}
      <ol className="league-ladder">
        {LEAGUES.map((l, i) => (
          <li key={l.key} className={i === lg.tier ? "is-cur" : i < lg.tier ? "is-done" : ""}>
            <LeagueShield league={l} size={38} locked={i > lg.tier} />
            <span>{l.name}</span><small>{leagueTarget(i)} XP/wk</small>
          </li>))}
      </ol>
    </section>);
}

/** Shown until the weekly league loads: tiers from lifetime XP. */
function TierCard({ xp: total, idle }: { xp: number; idle: number }) {
  const xp = leaguePoints(total, idle);
  const L = leagueFor(xp);
  return (
    <section className="league" aria-label="Your league" style={{ ["--lc" as string]: L.cur.c2, ["--ld" as string]: L.cur.c3 }}>
      <div className="league-main">
        <div className="league-shield"><LeagueShield league={L.cur} size={84} /></div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] font-black uppercase tracking-widest text-muted">Your league</div>
          <div className="text-2xl font-black leading-tight">{L.cur.name} League</div>
          <div className="league-bar" role="progressbar" aria-valuenow={L.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next league"><span style={{ width: `${Math.max(L.pct, 4)}%` }} /></div>
          <div className="text-xs font-bold text-muted mt-1">{L.next ? `${L.toNext} XP to ${L.next.name}` : "Top league reached"} · {total} XP total</div>
          {idle > IDLE_GRACE && <div className="text-xs font-black text-bad mt-1">You have been away {idle} days. Your league points are dropping. Finish a lesson to get them back.</div>}
        </div>
      </div>
      <ol className="league-ladder">
        {LEAGUES.map((l, i) => (
          <li key={l.key} className={i === L.index ? "is-cur" : i < L.index ? "is-done" : ""}>
            <LeagueShield league={l} size={38} locked={i > L.index} />
            <span>{l.name}</span><small>{l.min} XP</small>
          </li>))}
      </ol>
    </section>);
}
