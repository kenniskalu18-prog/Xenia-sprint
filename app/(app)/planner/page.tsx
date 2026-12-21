import { requireUser } from "@/lib/session";
import { Planner } from "@/components/Planner";
import { moduleCover } from "@/lib/moduleArt";
import { THEMES } from "@/lib/theme";

export const metadata = { title: "Planner & Notes" };

export default async function PlannerPage() {
  const { sb, profile } = await requireUser();
  const { data } = await sb.from("modules").select("code,title,course:courses(slug)").order("code");
  const seen: Record<string, number> = {};
  const courses = (data ?? []).filter((m) => m.code).map((m) => {
    const slug = (m.course as unknown as { slug?: string } | null)?.slug ?? "";
    const th = THEMES[slug] ?? THEMES.default; const shades = [th.t, th.d, th.deep, th.hi];
    const i = seen[slug] = (seen[slug] ?? -1) + 1;
    return { code: m.code as string, title: m.title as string, slug, cover: moduleCover(m.code as string, slug), color: shades[i % shades.length] };
  });
  return <Planner userId={profile.id} courses={courses} />;
}
