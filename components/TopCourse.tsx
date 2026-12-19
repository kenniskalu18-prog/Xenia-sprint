import { cookies } from "next/headers";
import { requireUser } from "@/lib/session";
import { loadLearn, nextLesson } from "@/lib/learn";
import { moduleCover } from "@/lib/moduleArt";
import { CourseSwitch } from "@/components/CourseSwitch";

/** Module picture button for the top bar, beside the profile picture. */
export async function TopCourse() {
  const { sb, user } = await requireUser();
  const jar = await cookies();
  const { courses, doneIds } = await loadLearn(sb, user.id);
  const mine = courses.filter((x) => x.enrolled);
  const c = (jar.get("xs_learn")?.value ?? "").split(".")[0];
  const course = courses.find((x) => x.slug === c) ?? mine[0] ?? null;
  if (!course) return null;
  const want = jar.get("xs_mod")?.value;
  const nx = nextLesson(course, doneIds);
  const mod = course.modules.find((m) => m.id === want) ?? course.modules.find((m) => nx && m.lessons.some((l) => l.id === nx.id)) ?? course.modules.find((m) => m.lessons.length);
  if (!mod) return null;
  const list = mine.some((x) => x.id === course.id) ? mine : [...mine, course];
  const data = list.map((x) => ({ slug: x.slug, title: x.title, mods: x.modules.filter((m) => m.lessons.length).map((m) => ({ id: m.id, code: m.code, title: m.title, n: m.lessons.length, d: m.lessons.filter((l) => doneIds.has(l.id)).length, cover: moduleCover(m.code, x.slug) })) }));
  return <CourseSwitch pct={mod.lessons.length ? Math.round((mod.lessons.filter((l) => doneIds.has(l.id)).length / mod.lessons.length) * 100) : 0} code={mod.code} cover={moduleCover(mod.code, course.slug)} activeMod={mod.id} courses={data} />;
}
