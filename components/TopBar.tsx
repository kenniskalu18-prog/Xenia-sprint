import Link from "next/link";
import { getStats, getHearts, requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icons";
import { Wordmark } from "@/components/Brand";

/** Mobile header + desktop corner: streak, XP and profile picture. */
export async function TopBar() {
  const [{ profile }, s, h] = await Promise.all([requireUser(), getStats(), getHearts()]);
  const pill = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-black text-sm";
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b-2 border-line">
      <div className="max-w-5xl mx-auto flex items-center gap-2 px-4 h-14">
        <Link href="/learn" className="md:hidden"><Wordmark /></Link>
        <div className="ml-auto flex items-center gap-2">
          <span className={`${pill} text-orange-500`} title="Day streak"><Icon name="fire" size={22} /><span className="text-ink">{s?.current_streak ?? 0}</span></span>
          <span className={`${pill} text-bad`} title={h.hearts >= 5 ? "Hearts: full" : `Hearts: next one in ${Math.ceil(h.next_in / 60)} min`}><Icon name="heart" size={22} /><span className="text-ink">{h.hearts}</span></span>
          <span className={`${pill} text-gold-dark`} title="Total XP"><Icon name="bolt" size={22} /><span className="text-ink">{s?.total_xp ?? 0}</span></span>
          <Link href="/profile" aria-label="Your profile"><Avatar avatar={profile.avatar} name={profile.display_name} size={36} /></Link>
        </div>
      </div>
    </header>
  );
}
