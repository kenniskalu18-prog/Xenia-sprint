import { requireUser, getStats, getIdleDays } from "@/lib/session";
import { PrivacyToggle } from "@/components/PrivacyToggle";
import { Leaderboard, type LbRow } from "@/components/Leaderboard";
import { ClassFolds } from "@/components/ClassFolds";
import { ClassBoardView } from "@/components/ClassBoardView";
import { ClassJoinFolds } from "@/components/ClassJoinFolds";
import { CompeteTabs } from "@/components/CompeteTabs";
import { Bee } from "@/components/Bee";

export const metadata = { title: "Class" };
export default async function ClassBoard({ searchParams }: { searchParams: Promise<{ scope?: string; course?: string; module?: string }> }) {
  const sp = await searchParams;
  const scope = sp.scope === "all" ? "all" : "week";
  const { sb, profile } = await requireUser();
  const st = await getStats();
  const idle = await getIdleDays();
  const { data: mc } = await sb.rpc("my_classes");
  const owns = Array.isArray(mc) && (mc as { owner: boolean }[]).some((c) => c.owner);
  if (!profile.cohort_id) return (
    <div className="max-w-xl mx-auto space-y-4 text-center">
      <CompeteTabs on="class" inClass={false} />
      <Bee pose="sprint" size={110} />
      <h1 className="text-2xl">Class</h1>
      <p className="text-muted font-semibold">You are learning on your own, and that is fine. You have <b className="text-ink">{st?.total_xp ?? 0} XP</b> so far. Leaderboards compare you with your classmates, so join a class to see them.</p>
      <div className="text-left"><ClassFolds inClass={false} owns={owns} /></div>
    </div>);
  return (<div className="max-w-xl mx-auto space-y-5">
    <CompeteTabs on="class" inClass />
    <ClassBoardView />
    <ClassJoinFolds />
  </div>);
}
