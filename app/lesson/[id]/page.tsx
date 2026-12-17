import { notFound, redirect } from "next/navigation";
import { requireUser, getHearts } from "@/lib/session";
import { LessonFlow } from "./runner";
import { blockedIds } from "@/lib/driveProbe";
import { OWN_DECKS, OWN_KEY, BOOKS, BOOK_WORDS, BOOK_PAGES, pageText, DEAD_TITLE } from "@/lib/ownSlides";
import type { QuizState } from "../../(app)/actions";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, user } = await requireUser();
  const { data: lesson } = await sb.from("lessons").select("id,title,body,objectives,source_ref,is_sample,module_id,prerequisite_lesson_id").eq("id", id).maybeSingle();
  if (!lesson) notFound();
  const [{ data: qs }, { data: done }, { data: mod }, { data: secs }, { data: sprog }, { data: qstate }, { data: chk }, { data: cardRows }] = await Promise.all([
    sb.from("questions").select("id,stem,image,position,section_id,kind,model3d,time_limit,question_options(id,text,position)").eq("lesson_id", id).order("position"),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", id).maybeSingle(),
    sb.from("modules").select("code,course_id,courses(slug,title)").eq("id", lesson.module_id).single(),
    sb.from("lesson_sections").select("id,position,title,body,source,textbook_ref,videos,slides,summary,checks,models,status").eq("lesson_id", id).order("position"),
    sb.from("section_progress").select("section_id").eq("user_id", user.id),
    sb.rpc("quiz_state", { p_lesson: id }),
    sb.from("check_progress").select("ticks").eq("user_id", user.id).eq("lesson_id", id).maybeSingle(),
    sb.from("flashcards").select("id,front,back,image,image_back,section_id").eq("lesson_id", id).order("position"),
  ]);
  const { data: sibs } = await sb.from("lessons").select("id,title").eq("module_id", lesson.module_id).order("position");
  const sibIds = (sibs ?? []).filter((r) => !r.title.startsWith("Clinical Level")).map((r) => r.id);
  const lessonNo = Math.max(1, sibIds.indexOf(lesson.id) + 1), lessonTotal = Math.max(sibIds.length, lessonNo);
  const course = (mod as unknown as { courses: { slug: string; title: string } } | null)?.courses;

  let lockedBy: string | null = null;
  if (lesson.prerequisite_lesson_id) {
    const { data: pre } = await sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", lesson.prerequisite_lesson_id).maybeSingle();
    if (!pre) { const { data: pl } = await sb.from("lessons").select("title").eq("id", lesson.prerequisite_lesson_id).maybeSingle(); lockedBy = pl?.title ?? "the previous lesson"; }
  }
  const hearts = await getHearts();
  const { count: tried } = await sb.from("quiz_attempts").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("lesson_id", id);
  const questions = (qs ?? []).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, time_limit: q.time_limit, model3d: q.model3d as { key: string; focus?: string[] } | null, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) }));
  const sections = (secs ?? []).map((x) => ({ ...x, videos: (x.videos as { id: string; title: string; channel?: string }[]) ?? [], checks: (x.checks as string[]) ?? [],
    models: (x.models as { key: string; focus?: string[]; caption?: string }[]) ?? [], questions: (qs ?? []).filter((q) => q.section_id === x.id && !q.model3d).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) })),
    more: (qs ?? []).filter((q) => q.section_id !== x.id && !q.model3d).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) })) }));
  // Sections show only slides a learner can open, and carry the handwritten notes that match them.
  const code = (mod as unknown as { code?: string } | null)?.code;
  const bks = code ? BOOKS[code] ?? [] : [];
  const all = [...bks.map((b) => b.id), ...sections.flatMap((x) => ((x.slides as { id: string }[] | null) ?? []).map((y) => y.id))].filter((i) => !i.startsWith("own-"));
  const blocked = all.length ? await blockedIds(all) : new Set<string>();
  const decks = OWN_DECKS.filter((o) => o.module === code && OWN_KEY[o.topic]?.test(lesson.title));
  const withNotes = sections.map((x, i) => {
    const keep = ((x.slides as { id: string; title: string }[] | null) ?? []).filter((y) => !blocked.has(y.id) && !DEAD_TITLE.test(y.title));
    const mine = decks.filter((o) => { const re = OWN_KEY[o.topic]; return re.test(x.title) || (i === 0 && !sections.some((z) => re.test(z.title))); }).map((o) => ({ id: o.id, title: o.title, kind: "slides", note: `Handwritten notes: ${o.sub}` }));
    const pages = bks.filter((bk) => !blocked.has(bk.id)).flatMap((bk) => Object.entries(BOOK_WORDS).filter(([t]) => OWN_KEY[t]?.test(x.title) || (i === 0 && OWN_KEY[t]?.test(lesson.title) && !sections.some((z) => OWN_KEY[t].test(z.title)))).map(([t, w]) => ({ id: bk.id, title: `${t}: ${bk.name}`, kind: "textbook", note: pageText(BOOK_PAGES[bk.id]?.[t]) ? `${pageText(BOOK_PAGES[bk.id]?.[t])} of ${bk.name}` : `Textbook pages from ${bk.name}`, x: w.join(","), n: bk.name, r: BOOK_PAGES[bk.id]?.[t]?.join("-") })));
    const rest = keep.filter((y) => !mine.some((m) => m.id === y.id));
    // Order: handwritten notes, class slides, then textbook pages last.
    return { ...x, slides: [...mine, ...rest.filter((y) => (y as { kind?: string }).kind !== "textbook"), ...pages, ...rest.filter((y) => (y as { kind?: string }).kind === "textbook")] };
  });
  return <LessonFlow firstTrial={(tried ?? 0) === 0} cards={cardRows ?? []} lessonNo={lessonNo} lessonTotal={lessonTotal} lockedBy={lockedBy} sections={withNotes as never} sectionsDone={(sprog ?? []).map((r) => r.section_id)} lessonId={lesson.id} title={lesson.title} body={lesson.body || (lesson.title.startsWith("Clinical Level") ? "**This is a clinical level.** It tests the last five lessons with clinical cases only: injuries, signs, nerve and vessel damage and what you would do. You need 70 percent to pass and unlock the next lessons. Revise the lessons before you start." : lesson.title.startsWith("Final Boss") ? "**This is the final boss.** It mixes everything in this module, including clinical cases. You need 70 percent to pass." : "Add approved class content here.")} objectives={lesson.objectives ?? []}
    sourceRef={lesson.source_ref} isSample={lesson.is_sample} courseSlug={course?.slug ?? null} backHref={course ? `/learn?c=${course.slug}&m=${lesson.module_id}&l=${lesson.id}` : "/learn"} questions={questions} saved={(qstate as QuizState | null) ?? null} ticks={(chk?.ticks as Record<string, boolean> | undefined) ?? {}} alreadyDone={!!done} hearts={hearts.hearts} nextIn={hearts.next_in} />;
}
