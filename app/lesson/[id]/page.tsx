import { notFound, redirect } from "next/navigation";
import { requireUser, getHearts } from "@/lib/session";
import { LessonFlow } from "./runner";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, user } = await requireUser();
  const { data: lesson } = await sb.from("lessons").select("id,title,body,objectives,source_ref,is_sample,module_id,prerequisite_lesson_id").eq("id", id).maybeSingle();
  if (!lesson) notFound();
  const [{ data: qs }, { data: done }, { data: mod }] = await Promise.all([
    sb.from("questions").select("id,stem,image,position,question_options(id,text,position)").eq("lesson_id", id).order("position"),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", id).maybeSingle(),
    sb.from("modules").select("course_id,courses(slug,title)").eq("id", lesson.module_id).single(),
  ]);
  const course = (mod as unknown as { courses: { slug: string; title: string } } | null)?.courses;

  if (lesson.prerequisite_lesson_id) {
    const { data: pre } = await sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", lesson.prerequisite_lesson_id).maybeSingle();
    if (!pre) redirect(course ? `/learn?c=${course.slug}&m=${lesson.module_id}` : "/learn");
  }
  const hearts = await getHearts();
  const questions = (qs ?? []).map((q) => ({ id: q.id, stem: q.stem, image: q.image, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) }));
  return <LessonFlow lessonId={lesson.id} title={lesson.title} body={lesson.body || "Add approved class content here."} objectives={lesson.objectives ?? []}
    sourceRef={lesson.source_ref} isSample={lesson.is_sample} courseSlug={course?.slug ?? null} backHref={course ? `/learn?c=${course.slug}&m=${lesson.module_id}&l=${lesson.id}` : "/learn"} questions={questions} alreadyDone={!!done} hearts={hearts.hearts} nextIn={hearts.next_in} />;
}
