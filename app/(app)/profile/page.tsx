import Link from "next/link";
import { requireUser, getStats } from "@/lib/session";
import { updateProfileAction } from "../actions";
import { signOut } from "../../(auth)/actions";
import { AvatarEditor } from "@/components/AvatarEditor";
import { Icon, type IconName } from "@/components/Icons";
import { LeagueCard } from "@/components/LeagueCard";

export const metadata = { title: "Profile" };
export default async function Profile() {
  const { sb, user, profile, isStaff } = await requireUser();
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
    <div className="max-w-xl mx-auto space-y-5">
      <section className="text-center space-y-1">
        <AvatarEditor uid={user.id} avatar={profile.avatar} name={profile.display_name} />
        <h1 className="text-2xl pt-2">{profile.display_name}</h1>
        <p className="text-sm text-muted">Joined {new Date(profile.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })} · Only your name and picture are visible to classmates.</p>
      </section>
      <section aria-label="Statistics" className="grid grid-cols-2 gap-3">
        {tiles.map((t) => (<div key={t.label} className="card flex items-center gap-3"><span className={t.color}><Icon name={t.icon} size={32} /></span>
          <div><div className="text-xl font-black leading-none">{t.value}</div><div className="text-xs font-extrabold uppercase tracking-wide text-muted mt-1">{t.label}</div></div></div>))}
      </section>
      <LeagueCard xp={s?.total_xp ?? 0} />
      <form action={updateProfileAction} className="card space-y-4"><h2 className="text-lg">Settings</h2>
        <div><label className="label" htmlFor="name">Display name</label><input id="name" name="name" defaultValue={profile.display_name} minLength={2} maxLength={40} required className="input" /></div>
        <div><label className="label" htmlFor="goal">Daily goal (lessons)</label>
          <select id="goal" name="goal" defaultValue={profile.daily_goal_lessons} className="input">{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} {n === 1 ? "lesson" : "lessons"} a day</option>)}</select></div>
        <label className="flex items-center gap-3 font-bold"><input type="checkbox" name="visible" defaultChecked={profile.show_on_leaderboards} className="size-6 accent-[#d9a600]" /> Show me on class leaderboards</label>
        <button className="btn btn-gold w-full">Save changes</button></form>
      <details className="card xpdrop">
        <summary><span className="text-lg font-black">Recent XP</span><span className="xp-count">{events?.length ?? 0} entries</span><span className="xp-chev" aria-hidden /></summary>
        {events?.length ? <ul className="xp-list" tabIndex={0} aria-label="Recent XP entries">{events.map((e) => (
          <li key={e.id}><span className="font-bold capitalize">{e.reason.replaceAll("_", " ")}</span><span className="font-black text-gold-deep whitespace-nowrap">+{e.amount} XP <span className="text-muted font-semibold">{new Date(e.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span></span></li>))}</ul>
          : <p className="text-sm text-muted mt-2">No XP yet. Complete a lesson to start your ledger.</p>}
      </details>
      {isStaff && <Link href="/admin" className="btn w-full">Open admin console</Link>}
      <form action={signOut}><button className="btn w-full !text-bad">Sign out</button></form>
    </div>);
}
