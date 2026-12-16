import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { loadLearn, nextLesson } from "@/lib/learn";
import { ProgressBar, Notice } from "@/components/ui";

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { sb, user } = await requireUser();
  const { courses, doneIds } = await loadLearn(sb, user.id);
  const course = courses.find((c) => c.slug === slug);
  if (!course) notFound();
  const next = nextLesson(course, doneIds);
  return (<>
    <div><Link href="/learn" className="text-sm underline">All courses</Link><h1 className="text-2xl font-black" style={{ color: "#111" }}>{course.title}</h1>
      <ProgressBar value={course.done} max={course.total} label="Course progress" /><p className="text-xs text-muted mt-1">{course.done}/{course.total} lessons complete</p></div>
    {!course.enrolled && <Notice>You are not enrolled in this course. <Link className="underline" href="/learn">Enrol first</Link> to earn XP.</Notice>}
    {course.modules.map((m) => (
      <section key={m.id} className="space-y-3" aria-label={m.title}>
        <h2 className="font-black text-lg">{m.title}</h2>
        <ol className="flex flex-col items-center gap-4">
          {m.lessons.map((l, i) => {
            const done = doneIds.has(l.id); const locked = !!l.prerequisite_lesson_id && !doneIds.has(l.prerequisite_lesson_id);
            const current = next?.id === l.id;
            const offset = [0, 36, 0, -36][i % 4];
            const cls = done ? "bg-ok text-white border-ink" : current ? "bg-gold border-ink" : locked ? "bg-line text-muted border-line" : "bg-white border-ink";
            return (<li key={l.id} style={{ transform: `translateX(${offset}px)` }} className="flex flex-col items-center gap-1 w-56 text-center">
              {locked ? <span className={`size-16 grid place-items-center rounded-full border-4 text-2xl ${cls}`} aria-label={`${l.title}, locked`}>🔒</span>
                : <Link href={`/lesson/${l.id}`} aria-label={`${l.title}${done ? ", completed" : current ? ", up next" : ""}`}
                    className={`size-16 grid place-items-center rounded-full border-4 text-2xl shadow-[0_4px_0_#111] ${cls}`}>{done ? "✓" : current ? "★" : i + 1}</Link>}
              <span className="text-sm font-bold">{l.title}</span>{l.is_sample && <span className="chip">Sample content</span>}
            </li>);
          })}
        </ol>
      </section>))}
    {!course.modules.length && <div className="card">Add approved class content here. An administrator can create modules and lessons in the Admin Console.</div>}
  </>);
}
