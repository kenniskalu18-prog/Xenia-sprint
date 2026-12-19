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
          <Link href="/shop" aria-label="Shop: buy diamonds and coins" className="absolute -left-2.5 top-1/2 -translate-y-1/2 grid size-5 place-items-center rounded-full border-2" style={{ background: "var(--color-paper)", borderColor: "var(--color-line)", boxShadow: "0 1px 2px rgba(0,0,0,.2)" }}><span className="relative block size-3"><span className="absolute -left-0.5 -top-0.5"><Gem size={9} /></span><span className="absolute -right-0.5 -bottom-0.5"><Gold size={8} /></span></span></Link></span>
        <Bell count={count ?? 0} />
      </div>
    </header>
  );
}
