import type { SupabaseClient } from "@supabase/supabase-js";

export type Lesson = { id: string; title: string; position: number; module_id: string; prerequisite_lesson_id: string | null; is_sample: boolean; thumb: string | null };
export type Module = { id: string; title: string; position: number; course_id: string; semester: number; code: string; summary: string; lessons: Lesson[] };
export type Course = { id: string; slug: string; title: string; description: string; color: string; modules: Module[]; total: number; done: number; enrolled: boolean };

export async function loadLearn(sb: SupabaseClient, userId: string): Promise<{ courses: Course[]; doneIds: Set<string> }> {
  const [{ data: cs }, { data: ms }, { data: ls }, { data: lp }, { data: en }] = await Promise.all([
    sb.from("courses").select("id,slug,title,description,color").order("position"),
    sb.from("modules").select("id,title,position,course_id,semester,code,summary").not("title", "like", "[SAMPLE]%").order("semester").order("position"),
    sb.from("lessons").select("id,title,position,module_id,prerequisite_lesson_id,is_sample,thumb").order("position"),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", userId),
    sb.from("course_enrollments").select("course_id").eq("user_id", userId),
  ]);
  const done = new Set((lp ?? []).map((r) => r.lesson_id as string));
  const enrolled = new Set((en ?? []).map((r) => r.course_id as string));
  const courses = (cs ?? []).map((c) => {
    const modules = (ms ?? []).filter((m) => m.course_id === c.id).map((m) => ({ ...m, lessons: (ls ?? []).filter((l) => l.module_id === m.id) as Lesson[] }));
    const all = modules.flatMap((m) => m.lessons);
    return { ...c, modules, total: all.length, done: all.filter((l) => done.has(l.id)).length, enrolled: enrolled.has(c.id) } as Course;
  });
  return { courses, doneIds: done };
}

/** First unfinished lesson whose prerequisite is complete. */
export function nextLesson(course: Course, done: Set<string>): Lesson | null {
  for (const m of course.modules) for (const l of m.lessons)
    if (!done.has(l.id) && (!l.prerequisite_lesson_id || done.has(l.prerequisite_lesson_id))) return l;
  return null;
}

export function courseEmoji(slug: string, title: string) {
  const k = `${slug} ${title}`.toLowerCase();
  return k.includes("anat") ? "🦴" : k.includes("physio") ? "🫀" : k.includes("bio") || k.includes("chem") ? "🧪" : "📘";
}
