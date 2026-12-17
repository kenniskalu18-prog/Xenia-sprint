import { requireUser, getStats } from "@/lib/session";
import { Leaderboard, type LbRow } from "@/components/Leaderboard";
import { JoinClass } from "@/components/JoinClass";
import { CreateClass } from "@/components/CreateClass";
import { LeaveClass } from "@/components/LeaveClass";
import { Bee } from "@/components/Bee";

export const metadata = { title: "Compete" };
export default async function Compete({ searchParams }: { searchParams: Promise<{ scope?: string; course?: string; module?: string }> }) {
  const sp = await searchParams;
  const scope = sp.scope === "all" ? "all" : "week";
  const { sb, profile } = await requireUser();
  const st = await getStats();
  if (!profile.cohort_id) return (
    <div className="max-w-xl mx-auto space-y-4 text-center">
      <Bee pose="sprint" size={130} />
      <h1 className="text-2xl">Class leaderboard</h1>
      <p className="text-muted font-semibold">You are learning on your own, and that is fine. You have <b className="text-ink">{st?.total_xp ?? 0} XP</b> so far. Leaderboards compare you with your classmates, so join a class to see them.</p>
      <JoinClass />
      <div className="text-left"><CreateClass /></div>
    </div>);
  const [{ data: courses }, { data: mods }] = await Promise.all([
    sb.from("courses").select("id,slug,title").order("position"),
    sb.from("modules").select("id,title,code,course_id").not("title", "like", "[SAMPLE]%").order("semester").order("position"),
  ]);
  const course = courses?.find((c) => c.id === sp.course)?.id ?? null;
  const mod = mods?.find((m) => m.id === sp.module && m.course_id === course)?.id ?? null;
  const { data } = await sb.rpc("leaderboard", { p_scope: scope, p_course: course, p_module: mod });
  return (<><Leaderboard totalXp={st?.total_xp ?? 0} courses={courses ?? []} modules={mods ?? []} initial={{ scope, course, module: mod, rows: (data ?? []) as LbRow[] }} /><div className="max-w-xl mx-auto mt-6 space-y-4"><JoinClass switching /><CreateClass /><LeaveClass /></div></>);
}
