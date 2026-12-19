import { requireUser, getStats } from "@/lib/session";
import { ClassBoardView } from "@/components/ClassBoardView";
import { JoinCreateButtons } from "@/components/JoinCreateButtons";
import { Bee } from "@/components/Bee";

export const metadata = { title: "Class" };
export default async function ClassBoard() {
  const { profile } = await requireUser();
  const st = await getStats();
  if (!profile.cohort_id) return (
    <div className="space-y-4 text-center">
      <Bee pose="sprint" size={110} />
      <h1 className="text-2xl">Class</h1>
      <p className="text-muted font-semibold">You are learning on your own, and that is fine. You have <b className="text-ink">{st?.total_xp ?? 0} XP</b> so far. Leaderboards compare you with your classmates, so join a class to see them.</p>
      <JoinCreateButtons />
    </div>);
  return (<div className="space-y-5">
    <JoinCreateButtons compact />
    <ClassBoardView />
  </div>);
}
