import { SchoolSetting } from "@/components/SchoolSetting";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";
import { PrivacyToggle, PrivateAccountToggle, GeneralBoardToggle, LeagueBadgeToggle, GroupAddToggle, FeedShareToggle } from "@/components/PrivacyToggle";

export const metadata = { title: "Privacy" };
export default async function PrivacySettings() {
  const { profile } = await requireUser();
  return (<div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/settings" aria-label="Back to settings" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
        <h1 className="text-2xl">Privacy</h1>
      </div>
      <section className="set-group"><div className="set-card"><PrivateAccountToggle initial={!!(profile as { is_private?: boolean }).is_private} /></div>
        <p className="text-xs text-muted mt-2">When on, other people see only your name and picture, and cannot follow you or see your progress.</p></section>
      <section className="set-group"><div className="set-card"><GeneralBoardToggle initial={(profile as { show_on_general?: boolean }).show_on_general !== false} /></div>
        <p className="text-xs text-muted mt-2">Everyone appears on the general leaderboard unless they turn this off. To win a monthly prize you may hide on at most 3 days of that month.</p></section>
      <section className="set-group"><div className="set-card"><PrivacyToggle initial={profile.show_on_leaderboards} /></div>
        <p className="text-xs text-muted mt-2">When this is off you stay off class boards and out of friend search and suggestions, and only people you accept as followers see your progress.</p></section>
      <section className="set-group"><div className="set-card"><FeedShareToggle initial={(profile as { share_feed?: boolean }).share_feed !== false} /></div></section>
      <section className="set-group"><div className="set-card"><LeagueBadgeToggle initial={(profile as { show_league?: boolean }).show_league !== false} /></div></section>
      <section className="set-group"><div className="set-card"><GroupAddToggle initial={!!(profile as { group_add_approval?: boolean }).group_add_approval} /></div></section>
      <section className="set-group"><div className="set-card"><SchoolSetting /></div></section>
      <section className="set-group"><div className="set-card"><p className="font-black">How rankings work</p>
        <p className="text-sm text-muted font-semibold mt-1">Ranked by XP. Ties are broken by quiz accuracy, then by who reached their XP first. XP rewards learning; it is not an exam score.</p></div></section>
      <div className="set-card !p-0 overflow-hidden"><Link href="/privacy" className="set-row"><span className="flex-1 font-black">Privacy policy</span><span className="set-chev" aria-hidden /></Link><Link href="/terms" className="set-row"><span className="flex-1 font-black">Terms of use</span><span className="set-chev" aria-hidden /></Link></div>
    </div>);
}
