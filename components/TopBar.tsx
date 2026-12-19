import Link from "next/link";
import { getStats, getHearts, requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";
import { HeartsPill } from "@/components/HeartsPill";
import { Bell } from "@/components/Bell";
import { TopCourse } from "@/components/TopCourse";

/** Mobile header + desktop corner: streak, XP and profile picture. */
export async function TopBar() {
  const [{ profile, sb }, s, h] = await Promise.all([requireUser(), getStats(), getHearts()]);
  const { count } = await sb.from("notifications").select("id", { count: "exact", head: true }).eq("read", false);
  const pill = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-black text-sm";
  return (
    <header className="sticky top-0 z-20 bg-paper border-b-2 border-line">
      <div className="max-w-5xl mx-auto flex items-center gap-2 pl-4 pr-6 h-14">
        <Link href="/profile" aria-label="Your profile" className="shrink-0"><Avatar avatar={profile.avatar} name={profile.display_name} size={38} /></Link>
        <TopCourse />
        <div className="ml-auto flex items-center gap-2">
          <Link href="/streak" className={`${pill} text-orange-500`} title="Day streak" aria-label={`${s?.current_streak ?? 0} day streak. Open your streak`}><Icon name="fire" size={22} /><span className="text-ink">{s?.current_streak ?? 0}</span></Link>
          <HeartsPill hearts={h.hearts} nextIn={h.next_in} />
          <span className={`${pill} text-gold-dark`} title="Total XP"><Icon name="bolt" size={22} /><span className="text-ink">{s?.total_xp ?? 0}</span></span>
          <Bell count={count ?? 0} />
        </div>
      </div>
    </header>
  );
}
