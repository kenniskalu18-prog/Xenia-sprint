import { ClassFolds } from "@/components/ClassFolds";
import Link from "next/link";
import { requireUser, getStats, getIdleDays } from "@/lib/session";
import { AvatarEditor } from "@/components/AvatarEditor";
import { Icon, type IconName } from "@/components/Icons";
import { LeagueCard } from "@/components/LeagueCard";
import { StreakFreezeCard } from "@/components/StreakFreezeCard";

export const metadata = { title: "Profile" };
export default async function Profile() {
  const { sb, user, profile } = await requireUser();
  const { data: mc } = await sb.rpc("my_classes");
  const owns = Array.isArray(mc) && mc.length > 0;
  const [s, { data: events }, { count }] = await Promise.all([
    getStats(), sb.from("xp_events").select("id,amount,reason,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(40),
    sb.from("user_achievements").select("code", { count: "exact", head: true })]);
  const tiles: { label: string; value: number; icon: IconName; color: string }[] = [
    { label: "Day streak", value: s?.current_streak ?? 0, icon: "fire", color: "text-orange-500" },
    { label: "Total XP", value: s?.total_xp ?? 0, icon: "bolt", color: "text-gold-dark" },
    { label: "Best streak", value: s?.best_streak ?? 0, icon: "fire", color: "text-bad" },
    { label: "Badges", value: count ?? 0, icon: "badges", color: "text-info" },
  ];
  return (
    <div className="max-w-xl mx-auto space-y-5 relative">
      <Link href="/settings" aria-label="Settings" className="gear-btn"><Icon name="gear" size={24} /></Link>
      <section className="text-center space-y-1">
        <AvatarEditor uid={user.id} avatar={profile.avatar} name={profile.display_name} />
        <h1 className="text-2xl pt-2">{profile.display_name}</h1>
        <p className="text-sm text-muted">Joined {new Date(profile.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })} · Only your name and picture are visible to classmates.</p>
      </section>
      <section aria-label="Statistics" className="grid grid-cols-2 gap-3">
        {tiles.map((t) => (<div key={t.label} className="card flex items-center gap-3"><span className={t.color}><Icon name={t.icon} size={32} /></span>
          <div><div className="text-xl font-black leading-none">{t.value}</div><div className="text-xs font-extrabold uppercase tracking-wide text-muted mt-1">{t.label}</div></div></div>))}
      </section>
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
