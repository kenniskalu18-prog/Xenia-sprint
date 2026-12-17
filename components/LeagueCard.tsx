import { LEAGUES, leagueFor, leaguePoints, IDLE_GRACE } from "@/lib/league";
import { LeagueShield } from "@/components/LeagueShield";

/** Current league, progress to the next one, and the whole ladder. Based on lifetime XP. */
export function LeagueCard({ xp: total, idle = 0 }: { xp: number; idle?: number }) {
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
          {idle <= IDLE_GRACE && idle > 0 && <div className="text-xs font-bold text-muted mt-1">Practise within {IDLE_GRACE - idle + 1} day{IDLE_GRACE - idle ? "s" : ""} to keep your league.</div>}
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
