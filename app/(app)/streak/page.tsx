import { Mascot } from "@/components/Mascot";
import Link from "next/link";
import { requireUser, getStats } from "@/lib/session";
import { StreakFreezeCard } from "@/components/StreakFreezeCard";
import { StreakCalendar } from "@/components/StreakCalendar";
import { StreakShare } from "@/components/StreakShare";
import { StreakGoal, StreakSociety } from "@/components/StreakGoal";
import { Icon } from "@/components/Icons";
import { FriendStreaksView } from "@/components/FriendStreaksView";

export const metadata = { title: "Streak" };
export default async function StreakPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "friends" ? "friends" : "me";
  const { sb, user, profile } = await requireUser();
  const s = tab === "friends" ? null : await getStats();
  const tz = s?.timezone ?? "Africa/Lagos";
  const { data } = await sb.from("xp_events").select("created_at").eq("user_id", user.id).gte("created_at", new Date(Date.now() - 400 * 86400000).toISOString()).order("created_at", { ascending: false }).limit(5000);
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
  const [{ data: td }, { data: da }, { data: soc }] = await Promise.all([
    sb.from("streak_touch_days").select("day").eq("user_id", user.id).gte("day", new Date(Date.now() - 400 * 86400000).toISOString().slice(0, 10)),
    sb.from("daily_activity").select("day,lessons").eq("user_id", user.id).gte("day", new Date(Date.now() - 400 * 86400000).toISOString().slice(0, 10)),
    sb.rpc("society_join"),
  ]);
  const days = [...new Set([...(data ?? []).map((r) => fmt.format(new Date(r.created_at as string))), ...(td ?? []).map((r) => r.day as string), ...(da ?? []).filter((r) => (r.lessons as number) >= 1).map((r) => r.day as string)])];
  const society = (soc ?? { member: false, best: 0 }) as { member: boolean; new?: boolean; best: number };
  const today = fmt.format(new Date());
  const n = s?.current_streak ?? 0;
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center justify-between"><Link href="/learn" aria-label="Close" className="text-muted"><Icon name="close" size={26} /></Link><h1 className="text-lg font-black">Streak</h1><StreakShare streak={n} username={profile.display_name} /></div>
    <div className="flex gap-2" role="tablist" aria-label="Streak view">{([["me", "Mine"], ["friends", "Friends"]] as const).map(([k, l]) => <Link key={k} role="tab" aria-selected={tab === k} replace href={k === "me" ? "/streak" : "/streak?tab=friends"} className={`flex-1 text-center px-4 py-2.5 rounded-full border-2 font-black text-sm ${tab === k ? "border-gold bg-gold-soft text-gold-deep" : "border-line text-muted"}`}>{l}</Link>)}</div>
    {tab === "friends" ? <FriendStreaksView /> : <>
    <section className="card flex items-center justify-between gap-4" aria-label="Current streak">
      <div><div className={`text-6xl font-black leading-none ${n ? "text-orange-500" : "text-muted"}`}>{n}</div><div className={`text-xl font-black mt-1 ${n ? "text-orange-500" : "text-muted"}`}>day streak{n ? "!" : ""}</div>
        <div className="text-xs font-bold text-muted mt-2">Best: {s?.best_streak ?? 0} days</div></div>
      <Mascot name="mito" size={120} motion="hop" label="" />
    </section>
    <StreakFreezeCard />
    <section className="space-y-2"><h2 className="text-lg">Streak calendar</h2><StreakCalendar days={days} today={today} /></section>
    <StreakGoal streak={n} />
    <StreakSociety member={society.member} isNew={!!society.new} best={Math.max(society.best, s?.best_streak ?? 0)} streak={n} />
  </>}
  </div>);
}
