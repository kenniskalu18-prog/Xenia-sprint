import Link from "next/link";
import { requireUser } from "@/lib/session";
import { loadLearn, nextLesson } from "@/lib/learn";
import { Bee } from "@/components/Bee";
import { ProgressBar, Stat, Notice } from "@/components/ui";

export const metadata = { title: "Home" };
export default async function Home({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { sb, user, profile } = await requireUser();
  const [{ courses, doneIds }, { data: stats }, { data: board }, { data: badges }, { data: ann }] = await Promise.all([
    loadLearn(sb, user.id), sb.rpc("my_stats"), sb.rpc("leaderboard", { p_scope: "week", p_course: null }),
    sb.from("user_achievements").select("code,earned_at").order("earned_at", { ascending: false }).limit(4),
    sb.from("announcements").select("id,title,body").eq("published", true).order("created_at", { ascending: false }).limit(2),
  ]);
  const mine = courses.filter((c) => c.enrolled);
  const next = mine.map((c) => ({ c, l: nextLesson(c, doneIds) })).find((x) => x.l);
  const s = stats as { current_streak: number; week_xp: number; today_lessons: number; daily_goal: number; goal_met: boolean; timezone: string } | null;
  const rows = (board ?? []) as { rank: number; display_name: string; xp: number; is_me: boolean }[];
  const me = rows.find((r) => r.is_me);
  return (<>
    <div className="flex items-center gap-3">
      <Bee pose={s?.goal_met ? "celebrate" : "welcome"} size={72} />
      <div><h1 className="text-2xl font-black">Hi, {profile.display_name}</h1>
        <p className="text-sm text-muted">{welcome ? "Welcome aboard. Your first lesson is waiting." : s?.goal_met ? "Daily goal done. Nicely paced." : "Small steps add up. One lesson today keeps your streak alive."}</p></div>
    </div>
    {ann?.map((a) => <Notice key={a.id}><b>{a.title}</b>{a.body ? `: ${a.body}` : ""}</Notice>)}
    <div className="grid grid-cols-3 gap-3">
      <Stat label="Streak" value={`🔥 ${s?.current_streak ?? 0}`} hint="days" />
      <Stat label="XP this week" value={s?.week_xp ?? 0} />
      <Stat label="Today" value={`${s?.today_lessons ?? 0}/${s?.daily_goal ?? 1}`} hint="lessons" />
    </div>
    <section className="card space-y-2" aria-labelledby="goal">
      <h2 id="goal" className="font-black">Daily goal</h2>
      <ProgressBar value={s?.today_lessons ?? 0} max={s?.daily_goal ?? 1} label="Daily goal progress" />
      <p className="text-xs text-muted">Days are counted in {s?.timezone ?? "Africa/Lagos"} time.</p>
    </section>
    <section className="card bg-gold-soft border-gold space-y-2" aria-labelledby="cont">
      <h2 id="cont" className="font-black">Continue learning</h2>
      {next ? (<><p className="font-bold">{next.l!.title}</p><p className="text-sm text-muted">{next.c.title}</p>
        <Link className="btn btn-gold" href={`/lesson/${next.l!.id}`}>Start lesson</Link></>)
        : mine.length ? <p>You have finished every available lesson. New content will appear here.</p>
        : <><p>You are not enrolled in a course yet.</p><Link className="btn btn-gold" href="/learn">Choose courses</Link></>}
    </section>
    <section aria-labelledby="crs" className="space-y-2"><h2 id="crs" className="font-black">Your courses</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {mine.map((c) => (<Link key={c.id} href={`/learn/${c.slug}`} className="card space-y-2 hover:border-ink" style={{ borderTop: `5px solid ${c.color}` }}>
          <div className="font-bold">{c.title}</div><ProgressBar value={c.done} max={c.total} label={`${c.title} progress`} />
          <div className="text-xs text-muted">{c.done}/{c.total} lessons</div></Link>))}
      </div></section>
    <section className="card space-y-2" aria-labelledby="lb"><div className="flex justify-between items-center"><h2 id="lb" className="font-black">This week</h2><Link className="underline text-sm font-bold" href="/compete">Full leaderboard</Link></div>
      {rows.length ? <ol className="space-y-1">{rows.slice(0, 3).map((r) => (
        <li key={r.rank} className={`flex justify-between rounded-lg px-2 py-1 ${r.is_me ? "bg-gold-soft font-bold" : ""}`}><span>{r.rank}. {r.display_name}</span><span>{r.xp} XP</span></li>))}
        {me && me.rank > 3 && <li className="flex justify-between rounded-lg px-2 py-1 bg-gold-soft font-bold"><span>{me.rank}. {me.display_name}</span><span>{me.xp} XP</span></li>}</ol>
        : <p className="text-sm text-muted">Finish a lesson to appear on this week&apos;s board.</p>}
    </section>
    {!!badges?.length && <p className="text-sm text-muted">Recent badges: <Link href="/achievements" className="underline font-bold">{badges.length} earned recently</Link></p>}
  </>);
}
