import Link from "next/link";
import { getStats, getHearts, requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";
import { Gem, Gold } from "@/components/Currency";
import { HeartsPill } from "@/components/HeartsPill";
import { Bell } from "@/components/Bell";
import { TopCourse } from "@/components/TopCourse";

/** Mobile header + desktop corner: streak, XP and profile picture. */
export async function TopBar() {
  const [{ profile, sb }, s, h] = await Promise.all([requireUser(), getStats(), getHearts()]);
  const { count } = await sb.from("notifications").select("id", { count: "exact", head: true }).eq("read", false);
  const pill = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-black text-sm";
  return (
    <header className="sticky top-0 z-20 topbar-flat">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-4 h-14">
        <Link href="/profile" aria-label="Your profile" className="shrink-0"><Avatar avatar={profile.avatar} name={profile.display_name} size={38} /></Link>
        <TopCourse />
        <Link href="/streak" className={`${pill} text-orange-500`} title="Day streak" aria-label={`${s?.current_streak ?? 0} day streak. Open your streak`}><Icon name="fire" size={22} /><span className="text-ink">{s?.current_streak ?? 0}</span></Link>
        <span className="relative inline-flex"><HeartsPill hearts={h.hearts} nextIn={h.next_in} />
          <Link href="/shop" aria-label="Shop: buy diamonds and coins" className="absolute -right-3 -top-2.5 flex items-center"><Gem size={17} /><span className="-ml-2 mt-1"><Gold size={15} /></span></Link></span>
        <Bell count={count ?? 0} />
      </div>
    </header>
  );
}
