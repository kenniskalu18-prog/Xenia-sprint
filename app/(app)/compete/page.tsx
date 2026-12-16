import { requireUser, getStats } from "@/lib/session";
import { Leaderboard, type LbRow } from "@/components/Leaderboard";

export const metadata = { title: "Compete" };
export default async function Compete({ searchParams }: { searchParams: Promise<{ scope?: string; course?: string; module?: string }> }) {
  const sp = await searchParams;
  const scope = sp.scope === "all" ? "all" : "week";
  const { sb } = await requireUser();
  const st = await getStats();
  const [{ data: courses }, { data: mods }] = await Promise.all([
    sb.from("courses").select("id,slug,title").order("position"),
    sb.from("modules").select("id,title,code,course_id").not("title", "like", "[SAMPLE]%").order("semester").order("position"),
  ]);
  const course = courses?.find((c) => c.id === sp.course)?.id ?? null;
  const mod = mods?.find((m) => m.id === sp.module && m.course_id === course)?.id ?? null;
  const { data } = await sb.rpc("leaderboard", { p_scope: scope, p_course: course, p_module: mod });
  return <Leaderboard totalXp={st?.total_xp ?? 0} courses={courses ?? []} modules={mods ?? []} initial={{ scope, course, module: mod, rows: (data ?? []) as LbRow[] }} />;
}
