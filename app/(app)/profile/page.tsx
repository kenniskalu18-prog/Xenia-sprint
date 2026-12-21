import Link from "next/link";
import { requireUser, getStats } from "@/lib/session";
import { AvatarEditor } from "@/components/AvatarEditor";
import { Icon, type IconName } from "@/components/Icons";
import { UsernameEditor } from "@/components/UsernameEditor";
import { QrCard } from "@/components/QrCard";
import { BadgeArt } from "@/components/BadgeArt";
import { MonthBadge } from "@/components/MonthBadge";
import { LeagueShield } from "@/components/LeagueShield";
import { LEAGUES } from "@/lib/league";
import { SchoolSetting } from "@/components/SchoolSetting";

export const metadata = { title: "Profile" };
export default async function Profile() {
  const { sb, user, profile } = await requireUser();
    const { data: uname } = await sb.rpc("ensure_username");
  const username = (uname as string) ?? "";
  const [{ data: card }, { data: earned }] = await Promise.all([sb.rpc("person_card", { p_username: username }), sb.from("user_achievements").select("code,earned_at").order("earned_at", { ascending: false }).limit(8)]);
  const soc = card as { followers: number; following: number } | null;
  const [s, { data: events }, { count }] = await Promise.all([
    getStats(), sb.from("xp_events").select("id,amount,reason,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(40),
    sb.from("user_achievements").select("code", { count: "exact", head: true })]);
  const { data: lg } = await sb.rpc("league_me"); const tier = Math.max(0, Math.min(LEAGUES.length - 1, ((lg as { tier?: number } | null)?.tier ?? 0)));
  const { data: mx } = await sb.rpc("my_month_xp"); const mxp = new Map(((mx as { ym: string; xp: number }[] | null) ?? []).map((r) => [r.ym, r.xp]));
  const nowD = new Date(); const months = [0, 1, 2, 3].map((d) => { const dt = new Date(nowD.getFullYear(), nowD.getMonth() - d, 1); return { m: dt.getMonth(), y: dt.getFullYear(), k: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`, xp: 0 }; }).map((o) => ({ ...o, xp: mxp.get(o.k) ?? 0 }));
  const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
  const tiles: { label: string; value: string | number; color: string; node: React.ReactNode }[] = [
    { label: "Day streak", value: days(s?.current_streak ?? 0), color: "text-orange-500", node: <Icon name="fire" size={34} /> },
    { label: "Best streak", value: days(s?.best_streak ?? 0), color: "text-bad", node: <Icon name="fire" size={34} /> },
    { label: "League", value: LEAGUES[tier].name, color: "", node: <LeagueShield league={LEAGUES[tier]} size={30} /> },
    { label: "Total XP", value: `${s?.total_xp ?? 0} XP`, color: "text-gold-dark", node: <Icon name="bolt" size={34} /> },
  ];
  return (
    <div className="max-w-xl mx-auto space-y-5 relative">
      <Link href="/settings" aria-label="Settings" className="gear-btn"><Icon name="gear" size={24} /></Link>
      <section className="text-center space-y-1">
        <AvatarEditor uid={user.id} avatar={profile.avatar} name={profile.display_name} />
        <h1 className="text-2xl pt-2">{profile.display_name}</h1>
        {username && <UsernameEditor initial={username} />}
        <p className="text-sm text-muted">Joined {new Date(profile.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
        <div className="flex justify-center gap-10 font-black pt-2"><Link href={`/people/${username}/following`}><div className="text-xl">{soc?.following ?? 0}</div><div className="text-xs text-muted">Following</div></Link><Link href={`/people/${username}/followers`}><div className="text-xl">{soc?.followers ?? 0}</div><div className="text-xs text-muted">Followers</div></Link></div>
        <div className="flex items-center gap-2 pt-2"><Link href="/friends" className="btn flex-1" aria-label="Add friends"><Icon name="friends" size={22} /><span className="ml-2">Add friends</span></Link>{username && <QrCard username={username} name={profile.display_name} avatar={profile.avatar} />}</div>
      </section>
      <section aria-label="Overview" className="space-y-3"><h2 className="prof-h">Overview</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5">
          {tiles.map((t) => (<div key={t.label} className="flex items-center gap-3 min-w-0"><span className={`shrink-0 ${t.color}`}>{t.node}</span>
            <div className="min-w-0"><div className="text-xl font-black leading-tight truncate">{t.value}</div><div className="text-xs font-bold text-muted leading-tight">{t.label}</div></div></div>))}
        </div></section>
      <section aria-label="Monthly badges" className="space-y-3"><Link href="/profile/badges" className="flex items-center justify-between"><h2 className="prof-h">Monthly badges</h2><span className="set-chev" aria-hidden /></Link>
        <ul className="flex gap-4 overflow-x-auto pb-1">{months.map((m) => <li key={m.k} className="shrink-0"><Link href={`/profile/badges/${m.k}`}><MonthBadge month={m.m} year={m.y} xp={m.xp} size={76} /></Link></li>)}</ul></section>
      <section aria-label="Achievements" className="space-y-3"><Link href="/achievements" className="flex items-center justify-between" aria-label="See all achievements"><h2 className="prof-h">Achievements</h2><span className="set-chev" aria-hidden /></Link>
        {earned?.length ? <ul className="ach-row">{earned.map((a) => <li key={a.code} className="shrink-0"><BadgeArt code={a.code} earned size={72} /></li>)}</ul> : <p className="text-sm text-muted">Earn your first achievement by finishing a lesson.</p>}</section>
      <Link href="/compete/class" className="card flex items-center gap-3 font-black"><span className="text-info"><Icon name="friends" size={26} /></span><span className="flex-1 text-lg">{profile.cohort_id ? "My class" : "Join or create a class"}</span><span className="set-chev" aria-hidden /></Link>
      <details className="card xpdrop">
        <summary><span className="text-lg font-black">My school</span><span className="xp-count">Edit</span><span className="xp-chev" aria-hidden /></summary>
        <div className="pt-3"><SchoolSetting /></div>
      </details>
      <details className="card xpdrop">
        <summary><span className="text-lg font-black">Recent XP</span><span className="xp-count">{events?.length ?? 0} entries</span><span className="xp-chev" aria-hidden /></summary>
        {events?.length ? <ul className="xp-list" tabIndex={0} aria-label="Recent XP entries">{events.map((e) => (
          <li key={e.id}><span className="font-bold capitalize">{e.reason.replaceAll("_", " ")}</span><span className="font-black text-gold-deep whitespace-nowrap">+{e.amount} XP <span className="text-muted font-semibold">{new Date(e.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span></span></li>))}</ul>
          : <p className="text-sm text-muted mt-2">No XP yet. Complete a lesson to start your ledger.</p>}
      </details>
    </div>);
}
