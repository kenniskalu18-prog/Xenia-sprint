import { TopColor } from "@/components/TopColor";
import { Mascot } from "@/components/Mascot";
import Link from "next/link";
import { requireUser, getStats } from "@/lib/session";
import { StreakFreezeCard } from "@/components/StreakFreezeCard";
import { StreakCalendar } from "@/components/StreakCalendar";
import { StreakShare } from "@/components/StreakShare";
import { StreakGoal, StreakSociety } from "@/components/StreakGoal";
import { Icon } from "@/components/Icons";
import { StreakClock } from "@/components/StreakClock";
import { FriendStreakHero } from "@/components/FriendStreakHero";
import { FriendStreaksView } from "@/components/FriendStreaksView";

export const metadata = { title: "Streak" };
export default async function StreakPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab === "friends" ? "friends" : "me";
  const { sb, user, profile } = await requireUser();
  const s = tab === "friends" ? null : await getStats();
  const tz = s?.timezone ?? "Africa/Lagos";
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
  const [{ data: td }, { data: da }, { data: soc }, { data: fz }] = await Promise.all([
    sb.from("streak_touch_days").select("day").eq("user_id", user.id).gte("day", new Date(Date.now() - 400 * 86400000).toISOString().slice(0, 10)),
    sb.from("daily_activity").select("day,lessons").eq("user_id", user.id).gte("day", new Date(Date.now() - 400 * 86400000).toISOString().slice(0, 10)),
    sb.rpc("society_join"),
    sb.from("streak_freeze_days").select("day").eq("user_id", user.id),
  ]);
  const days = [...new Set([...(td ?? []).map((r) => r.day as string), ...(da ?? []).filter((r) => (r.lessons as number) >= 1).map((r) => r.day as string)])];
  const society = (soc ?? { member: false, best: 0 }) as { member: boolean; new?: boolean; best: number };
  const today = fmt.format(new Date());
  const n = s?.current_streak ?? 0;
  const fr = tab === "friends";
  const head = (<div className="relative z-[1]">
    {fr && <TopColor name="orange" />}
    {fr && <div aria-hidden style={{ position: "fixed", top: 0, left: 0, right: 0, height: "calc(env(safe-area-inset-top, 0px) + 2px)", background: "#FF7A2F", zIndex: 60, pointerEvents: "none" }} />}
    {fr && <div aria-hidden className="absolute -z-0 top-[-300px] bottom-0 left-1/2 w-screen max-w-[100vw] -translate-x-1/2" style={{ background: "linear-gradient(180deg,#FF7A2F,#F0552B)" }} />}
    <div className="relative flex items-center justify-between"><Link href="/learn" aria-label="Close" className={fr ? "text-white" : "text-muted"}><Icon name="close" size={26} /></Link><h1 className={`text-lg font-black ${fr ? "text-white" : ""}`}>Streak</h1>{fr ? <span className="size-7" aria-hidden /> : <StreakShare streak={n} username={profile.display_name} />}</div>
    <div className="relative mt-3 flex" role="tablist" aria-label="Streak view">{([["me", "Mine"], ["friends", "Friends"]] as const).map(([k, l]) => <Link key={k} role="tab" aria-selected={tab === k} replace href={k === "me" ? "/streak" : "/streak?tab=friends"} className={`flex-1 text-center py-3 font-black text-base border-b-[3px] ${tab === k ? (fr ? "border-white text-white" : "border-gold text-ink") : (fr ? "border-white/25 text-white/70" : "border-line text-muted")}`}>{l}</Link>)}</div>
    {fr && <FriendStreakHero bare />}
  </div>);
  return (<div className="max-w-xl mx-auto space-y-5">
    {head}
    {tab === "friends" ? <FriendStreaksView bare /> : <>
    <section className="card flex items-center justify-between gap-4" aria-label="Current streak">
      <div><div className={`text-6xl font-black leading-none ${n ? "text-orange-500" : "text-muted"}`}>{n}</div><div className={`text-xl font-black mt-1 ${n ? "text-orange-500" : "text-muted"}`}>day streak{n ? "!" : ""}</div>
        <div className="text-xs font-bold text-muted mt-2">Best: {s?.best_streak ?? 0} days</div></div>
      <Mascot name="mito" size={120} motion="hop" label="" />
    </section>
    <StreakClock streak={n} doneToday={days.includes(today)} tz={tz} />
    <section className="card space-y-1" aria-label="How the streak works"><h2 className="text-lg">How your streak works</h2>
      <p className="text-sm font-semibold text-muted">A day counts when you finish a lesson or review a finished lesson all the way through. Opening the app or starting a quiz does not count. Practice, blitz and games earn XP but do not count for the streak. Missed a day? A streak freeze covers it.</p></section>
    <StreakFreezeCard />
    <section className="space-y-2"><h2 className="text-lg">Streak calendar</h2><StreakCalendar days={days} today={today} frozen={(fz ?? []).map((r) => r.day as string)} /></section>
    <StreakGoal streak={n} />
    <StreakSociety member={society.member} isNew={!!society.new} best={Math.max(society.best, s?.best_streak ?? 0)} streak={n} />
  </>}
  </div>);
}
