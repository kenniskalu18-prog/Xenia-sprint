import { Icon } from "@/components/Icons";

const GOALS = [7, 14, 30, 50, 100, 150, 200, 365, 500, 1000];
const Cal = ({ n, done }: { n?: number | string; done?: boolean }) => (<span className="grid size-11 place-items-center rounded-xl text-white font-black shrink-0" style={{ background: done ? "#FF9600" : "var(--color-line)", boxShadow: done ? "0 3px 0 #C76F00" : "0 3px 0 var(--color-muted)" }}>{done ? <Icon name="check" size={22} /> : n}</span>);

/** Progress to the next streak target. */
export function StreakGoal({ streak }: { streak: number }) {
  const goal = GOALS.find((g) => g > streak) ?? streak + 100;
  const start = [...GOALS].reverse().find((g) => g <= streak) ?? 0;
  const pct = Math.max(2, Math.min(100, Math.round(((streak - start) / (goal - start)) * 100)));
  return (<section className="space-y-2" aria-label="Streak goal"><h2 className="text-lg">Streak Goal</h2>
    <div className="card space-y-3"><div className="flex items-center gap-3"><Cal done />
      <div className="flex-1 h-4 rounded-full bg-line overflow-hidden" role="progressbar" aria-valuenow={streak} aria-valuemin={0} aria-valuemax={goal}><div className="h-full rounded-full" style={{ width: `${pct}%`, background: "#FF9600" }} /></div>
      <Cal n={goal} /></div>
      <p className="font-black text-muted tabular-nums">{streak} / {goal} DAYS</p></div></section>);
}

/** A 7 day streak gets you in for good: 25 coins on joining, the Society badge, and a standing place on this page. */
export function StreakSociety({ member, isNew, best, streak }: { member: boolean; isNew: boolean; best: number; streak: number }) {
  return (<section className="space-y-2" aria-label="Streak Society"><h2 className="text-lg">Streak Society</h2>
    {member ? (<div className="card flex items-center gap-4" style={{ borderColor: "#FF9600" }}>
      <span className="grid size-16 place-items-center rounded-2xl text-white shrink-0" style={{ background: "linear-gradient(#FFB020,#FF7A00)", boxShadow: "0 4px 0 #C76F00" }}><Icon name="fire" size={38} /></span>
      <div><p className="font-black text-lg">You are in the Streak Society</p>
        <p className="text-sm font-semibold text-muted">{isNew ? "Welcome! 25 coins have been added to your wallet." : `Best streak ${best} days. Membership is yours to keep.`}</p></div></div>)
    : (<div className="card flex items-center gap-4"><span className="grid size-16 place-items-center rounded-2xl shrink-0" style={{ background: "var(--color-line)", color: "var(--color-muted)" }}><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="5" y="11" width="14" height="10" rx="2.500" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg></span>
      <div><p className="font-black">Reach a 7 day streak to join the Streak Society and earn exclusive rewards.</p><p className="text-sm font-semibold text-muted mt-1">{Math.max(0, 7 - Math.max(streak, best))} more day{7 - Math.max(streak, best) === 1 ? "" : "s"} to go.</p></div></div>)}
    <p className="text-xs font-semibold text-muted">How it works: reach a 7 day streak once and you are in for good. Joining pays 25 coins one time. Everyone starts with 2 streak freezes, and you earn another for every 7 days in a row (you can hold 2).</p>
  </section>);
}
