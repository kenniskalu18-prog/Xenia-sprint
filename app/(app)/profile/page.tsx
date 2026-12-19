import { ClassFolds } from "@/components/ClassFolds";
import Link from "next/link";
import { requireUser, getStats, getIdleDays } from "@/lib/session";
import { AvatarEditor } from "@/components/AvatarEditor";
import { Icon, type IconName } from "@/components/Icons";
import { LeagueCard } from "@/components/LeagueCard";
import { StreakFreezeCard } from "@/components/StreakFreezeCard";
import { UsernameEditor } from "@/components/UsernameEditor";
import { QrCard } from "@/components/QrCard";
import { BadgeArt } from "@/components/BadgeArt";
import { MonthBadge } from "@/components/MonthBadge";

export const metadata = { title: "Profile" };
export default async function Profile() {
  const { sb, user, profile } = await requireUser();
  const { data: mc } = await sb.rpc("my_classes");
  const owns = Array.isArray(mc) && mc.length > 0;
  const { data: uname } = await sb.rpc("ensure_username");
  const username = (uname as string) ?? "";
  const [{ data: card }, { data: earned }] = await Promise.all([sb.rpc("person_card", { p_username: username }), sb.from("user_achievements").select("code,earned_at").order("earned_at", { ascending: false }).limit(8)]);
  const soc = card as { followers: number; following: number } | null;
  const [s, { data: events }, { count }] = await Promise.all([
    getStats(), sb.from("xp_events").select("id,amount,reason,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(40),
    sb.from("user_achievements").select("code", { count: "exact", head: true })]);
  const GOAL = 300; const now = new Date();
  const monthXp = new Map<string, number>();
  const { data: mx } = await sb.from("xp_events").select("amount,created_at").eq("user_id", user.id).gte("created_at", new Date(now.getFullYear(), now.getMonth() - 5, 1).toISOString()).limit(5000);
  for (const e of mx ?? []) { const d = new Date(e.created_at as string); const k = `${d.getFullYear()}-${d.getMonth()}`; monthXp.set(k, (monthXp.get(k) ?? 0) + (e.amount as number)); }
  const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return { m: d.getMonth(), y: d.getFullYear(), pct: Math.round(((monthXp.get(`${d.getFullYear()}-${d.getMonth()}`) ?? 0) / GOAL) * 100) }; });
  const [{ data: lg }, { data: enr }] = await Promise.all([sb.from("league_state").select("tier").eq("user_id", user.id).maybeSingle(), sb.from("course_enrollments").select("courses(title)").eq("user_id", user.id)]);
  const courseNames = (enr ?? []).map((r) => (r as unknown as { courses: { title: string } | null }).courses?.title).filter(Boolean) as string[];
  const tiles: { label: string; value: number; icon: IconName; color: string }[] = [
    { label: "Day streak", value: s?.current_streak ?? 0, icon: "fire", color: "text-orange-500" },
    { label: "Total XP", value: s?.total_xp ?? 0, icon: "bolt", color: "text-gold-dark" },
    { label: "Best streak", value: s?.best_streak ?? 0, icon: "fire", color: "text-bad" },
    { label: "Achievements", value: count ?? 0, icon: "badges", color: "text-info" },
  ];
  return (
    <div className="max-w-xl mx-auto space-y-5 relative">
      <Link href="/settings" aria-label="Settings" className="gear-btn"><Icon name="gear" size={24} /></Link>
      <section className="text-center space-y-1">
        <AvatarEditor uid={user.id} avatar={profile.avatar} name={profile.display_name} />
        <h1 className="text-2xl pt-2">{profile.display_name}</h1>
        {username && <UsernameEditor initial={username} />}
        <p className="text-sm text-muted">Joined {new Date(profile.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
        <div className="flex justify-center gap-10 font-black pt-2"><Link href="/friends"><div className="text-xl">{soc?.following ?? 0}</div><div className="text-xs text-muted">Following</div></Link><Link href="/friends"><div className="text-xl">{soc?.followers ?? 0}</div><div className="text-xs text-muted">Followers</div></Link></div>
        <div className="flex items-center gap-2 pt-2"><Link href="/friends" className="btn flex-1" aria-label="Add friends"><Icon name="friends" size={22} /><span className="ml-2">Add friends</span></Link>{username && <QrCard username={username} name={profile.display_name} avatar={profile.avatar} />}</div>
      </section>
      <section aria-label="Overview" className="space-y-2"><h2 className="text-xs font-black uppercase tracking-widest text-muted">Overview</h2>
        <div className="grid grid-cols-2 gap-3">
          {tiles.map((t) => (<div key={t.label} className="card flex items-center gap-3"><span className={t.color}><Icon name={t.icon} size={30} /></span>
            <div className="min-w-0"><div className="text-xl font-black leading-none">{t.value}</div><div className="text-xs font-extrabold uppercase tracking-wide text-muted mt-1">{t.label}</div></div></div>))}
          <div className="card flex items-center gap-3"><span className="text-gold-dark"><Icon name="trophy" size={30} /></span><div className="min-w-0"><div className="text-xl font-black leading-none capitalize">{(lg?.tier as string) ?? "Bronze"}</div><div className="text-xs font-extrabold uppercase tracking-wide text-muted mt-1">League</div></div></div>
          <div className="card flex items-center gap-3"><span className="text-ok"><Icon name="learn" size={30} /></span><div className="min-w-0"><div className="text-base font-black leading-tight truncate">{courseNames[0] ?? "None yet"}{courseNames.length > 1 ? ` +${courseNames.length - 1}` : ""}</div><div className="text-xs font-extrabold uppercase tracking-wide text-muted mt-1">Courses</div></div></div>
        </div></section>
      <section aria-label="Monthly badges" className="space-y-2"><h2 className="text-xs font-black uppercase tracking-widest text-muted">Monthly badges</h2>
        <div className="card space-y-3"><div className="flex justify-between gap-1 overflow-x-auto">{months.map((m) => <MonthBadge key={`${m.y}-${m.m}`} month={m.m} year={m.y} pct={m.pct} size={66} />)}</div>
          <p className="text-xs font-semibold text-muted">Earn {GOAL} XP in a month to win its badge.</p></div></section>
      <section aria-label="Achievements" className="space-y-2"><div className="flex items-center justify-between"><h2 className="text-lg">Achievements</h2><Link href="/achievements" className="text-sm font-black text-info" aria-label="See all achievements">See all</Link></div>
        {earned?.length ? <ul className="flex gap-3 overflow-x-auto pb-1">{earned.map((a) => <li key={a.code} className="shrink-0"><BadgeArt code={a.code} earned size={72} /></li>)}</ul> : <p className="text-sm text-muted">Earn your first achievement by finishing a lesson.</p>}</section>
      <StreakFreezeCard />
      <LeagueCard xp={s?.total_xp ?? 0} idle={await getIdleDays()} />
      <ClassFolds inClass={!!profile.cohort_id} owns={owns} />
      <details className="card xpdrop">
        <summary><span className="text-lg font-black">Recent XP</span><span className="xp-count">{events?.length ?? 0} entries</span><span className="xp-chev" aria-hidden /></summary>
        {events?.length ? <ul className="xp-list" tabIndex={0} aria-label="Recent XP entries">{events.map((e) => (
          <li key={e.id}><span className="font-bold capitalize">{e.reason.replaceAll("_", " ")}</span><span className="font-black text-gold-deep whitespace-nowrap">+{e.amount} XP <span className="text-muted font-semibold">{new Date(e.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span></span></li>))}</ul>
          : <p className="text-sm text-muted mt-2">No XP yet. Complete a lesson to start your ledger.</p>}
      </details>
    </div>);
}
