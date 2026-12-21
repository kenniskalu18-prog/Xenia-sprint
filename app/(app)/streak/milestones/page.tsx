import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";
import { TIERS } from "@/components/StreakMilestone";
import { MilestoneGallery } from "@/components/MilestoneGallery";

export const metadata = { title: "Streak milestones" };
const DAYS = [7, 14, 30, 50, 90, 180, 365, 730, 1000];
export default async function Page() {
  const { profile } = await requireUser();
  void TIERS;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3"><Link href="/streak" aria-label="Back" className="text-muted"><Icon name="back" size={26} /></Link><h1 className="text-lg font-black">Streak milestones</h1></div>
      <p className="text-sm font-semibold text-muted">Each stretch of days has its own flame, sky and bee. Tap a milestone to see it and share it.</p>
      <MilestoneGallery days={DAYS} username={profile.display_name} />
    </div>
  );
}
