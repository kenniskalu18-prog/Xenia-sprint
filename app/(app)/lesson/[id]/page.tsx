import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Md, Notice } from "@/components/ui";
import { LessonRunner } from "./runner";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, user } = await requireUser();
  const { data: lesson } = await sb.from("lessons").select("id,title,body,objectives,source_ref,is_sample,module_id,prerequisite_lesson_id").eq("id", id).maybeSingle();
  if (!lesson) notFound();
  const [{ data: qs }, { data: done }, { data: mod }] = await Promise.all([
    sb.from("questions").select("id,stem,position,question_options(id,text,position)").eq("lesson_id", id).order("position"),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", id).maybeSingle(),
    sb.from("modules").select("course_id,courses(slug,title)").eq("id", lesson.module_id).single(),
  ]);
  const course = (mod as unknown as { courses: { slug: string; title: string } } | null)?.courses;
  const questions = (qs ?? []).map((q) => ({ id: q.id, stem: q.stem, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) }));
  return (<>
    {course && <Link href={`/learn/${course.slug}`} className="text-sm underline">← {course.title}</Link>}
    <h1 className="text-2xl font-black">{lesson.title}</h1>
    {lesson.is_sample && <Notice>Sample content: unverified demonstration material, not official CCMAS teaching.</Notice>}
    {!!lesson.objectives?.length && <div className="card"><div className="font-black mb-1">Learning objectives</div><ul className="list-disc pl-5 text-sm">{lesson.objectives.map((o: string) => <li key={o}>{o}</li>)}</ul></div>}
    <div className="card"><Md text={lesson.body || "Add approved class content here."} /></div>
    {lesson.source_ref && <p className="text-xs text-muted">Source: {lesson.source_ref}</p>}
    <LessonRunner lessonId={lesson.id} questions={questions} alreadyDone={!!done} />
  </>);
}
