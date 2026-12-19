import Link from "next/link";
import { requireUser, getStats } from "@/lib/session";
import { StreakFreezeCard } from "@/components/StreakFreezeCard";
import { StreakCalendar } from "@/components/StreakCalendar";
import { StreakShare } from "@/components/StreakShare";
import { Icon } from "@/components/Icons";

export const metadata = { title: "Streak" };
export default async function StreakPage() {
  const { sb, user, profile } = await requireUser();
  const s = await getStats();
  const tz = s?.timezone ?? "Africa/Lagos";
  const { data } = await sb.from("xp_events").select("created_at").eq("user_id", user.id).gte("created_at", new Date(Date.now() - 400 * 86400000).toISOString()).order("created_at", { ascending: false }).limit(5000);
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
  const days = [...new Set((data ?? []).map((r) => fmt.format(new Date(r.created_at as string))))];
  const today = fmt.format(new Date());
  const n = s?.current_streak ?? 0;
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="flex items-center justify-between"><Link href="/learn" aria-label="Close" className="text-muted"><Icon name="close" size={26} /></Link><h1 className="text-lg font-black">Streak</h1><StreakShare streak={n} username={profile.display_name} /></div>
    <section className="card flex items-center justify-between gap-4" aria-label="Current streak">
      <div><div className={`text-6xl font-black leading-none ${n ? "text-orange-500" : "text-muted"}`}>{n}</div><div className={`text-xl font-black mt-1 ${n ? "text-orange-500" : "text-muted"}`}>day streak{n ? "!" : ""}</div>
        <div className="text-xs font-bold text-muted mt-2">Best: {s?.best_streak ?? 0} days</div></div>
      <span className={n ? "text-orange-500" : "text-muted opacity-50"}><Icon name="fire" size={96} /></span>
    </section>
    <StreakFreezeCard />
    <section className="space-y-2"><h2 className="text-lg">Streak calendar</h2><StreakCalendar days={days} today={today} /></section>
  </div>);
}
