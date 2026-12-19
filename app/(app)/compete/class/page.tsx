import { requireUser, getStats, getIdleDays } from "@/lib/session";
import { PrivacyToggle } from "@/components/PrivacyToggle";
import { Leaderboard, type LbRow } from "@/components/Leaderboard";
import { ClassFolds } from "@/components/ClassFolds";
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
  const [{ data: courses }, { data: mods }] = await Promise.all([
    sb.from("courses").select("id,slug,title").order("position"),
    sb.from("modules").select("id,title,code,course_id").not("title", "like", "[SAMPLE]%").order("semester").order("position"),
  ]);
  const course = courses?.find((c) => c.id === sp.course)?.id ?? null;
  const mod = mods?.find((m) => m.id === sp.module && m.course_id === course)?.id ?? null;
  const { data } = await sb.rpc("leaderboard", { p_scope: scope, p_course: course, p_module: mod });
  return (<><div className="max-w-xl mx-auto mb-3"><CompeteTabs on="class" inClass /></div><Leaderboard totalXp={st?.total_xp ?? 0} idle={idle} courses={courses ?? []} modules={mods ?? []} initial={{ scope, course, module: mod, rows: (data ?? []) as LbRow[] }} /><div className="max-w-xl mx-auto mt-6 space-y-4"><div className="card"><PrivacyToggle initial={profile.show_on_leaderboards} /></div><ClassFolds inClass owns={owns} /></div></>);
}
