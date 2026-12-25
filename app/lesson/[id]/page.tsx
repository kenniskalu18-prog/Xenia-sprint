import { freeChapter } from "@/lib/freeBooks";
import { isFreeNote } from "@/lib/freeNotes";
import { notFound, redirect } from "next/navigation";
import { requireUser, getHearts } from "@/lib/session";
import { LessonFlow } from "./runner";
import { blockedIds } from "@/lib/driveProbe";
import { BOOKS } from "@/lib/ownSlides";
import { studyFor, spreadVideos, type Study } from "@/lib/attach";
import type { QuizState } from "../../(app)/actions";

export default async function LessonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string }> }) {
  const { id } = await params;
  const from = (await searchParams).from; const backTo = typeof from === "string" && /^\/(plan|library|learn|blitz|flashcards)(\/|\?|$)/.test(from) ? from : null;
  const { sb, user } = await requireUser();
  const { data: lesson } = await sb.from("lessons").select("id,title,body,objectives,source_ref,is_sample,module_id,prerequisite_lesson_id,thumb").eq("id", id).maybeSingle();
  if (!lesson) notFound();
  const { data: access } = await sb.rpc("has_access");
  if (access === false && !(((await sb.rpc("free_lessons")).data as string[] | null) ?? []).includes(id)) redirect("/plans");
  const [{ data: qs }, { data: done }, { data: mod }, { data: secs }, { data: sprog }, { data: qstate }, { data: chk }, { data: cardRows }] = await Promise.all([
    sb.from("questions").select("id,stem,image,position,section_id,kind,qtype,payload,model3d,time_limit,question_options(id,text,position)").eq("lesson_id", id).order("position"),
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
  const questions = (qs ?? []).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, qtype: q.qtype, payload: q.payload, time_limit: q.time_limit, model3d: q.model3d as { key: string; focus?: string[] } | null, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) }));
  const sections = spreadVideos((secs ?? []).map((x) => ({ ...x, videos: (x.videos as { id: string; title: string; channel?: string }[]) ?? [], checks: (x.checks as string[]) ?? [],
    models: (x.models as { key: string; focus?: string[]; caption?: string }[]) ?? [], questions: (qs ?? []).filter((q) => q.section_id === x.id && !q.model3d).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, qtype: q.qtype, payload: q.payload, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) })),
    more: (qs ?? []).filter((q) => q.section_id !== x.id && !q.model3d).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, qtype: q.qtype, payload: q.payload, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) })) })));
  // Sections show only slides a learner can open, and carry the handwritten notes that match them.
  const code = (mod as unknown as { code?: string } | null)?.code;
  const bks = code ? BOOKS[code] ?? [] : [];
  const all = [...bks.map((b) => b.id), ...sections.flatMap((x) => ((x.slides as { id: string }[] | null) ?? []).map((y) => y.id))].filter((i) => !i.startsWith("own-"));
  const blocked = all.length ? await blockedIds(all) : new Set<string>();
  const titles = sections.map((z) => z.title as string);
  const lt = (lesson as unknown as { thumb?: string | null }).thumb; const art = lt && /^[a-z0-9-]{1,80}$/.test(lt) && !/^(e|p|fc|mod)-/.test(lt) ? `/media/${lt}` : "";
  const withNotes = sections.map((x, i) => ({ ...x, slides: studyFor(code, lesson.title, titles, i, (x.slides as Study[] | null) ?? [], blocked).map((y) => ({ ...y, art, mc: code ?? "" })) }));
  // Free mode: only the first slide and first video of the module play here; no textbooks. The rest show as padlocks with no names.
  // Class textbooks are not shown inside sections for now; free chapters are linked instead.
  let shown = withNotes.map((x) => ({ ...x, slides: x.slides.filter((y) => y.kind !== "textbook" && !(y as { x?: string }).x) }));
  if ((await sb.rpc("has_access")).data === false) {
    const open = new Set(((await sb.rpc("free_open_ids")).data as string[] | null) ?? []);
    shown = shown.map((x) => {
      const slides = x.slides.filter((y) => y.kind !== "textbook" && isFreeNote(y.id)).map((y) => ({ ...y, title: y.id.startsWith("own-") ? "Handwritten notes" : "Slides", note: undefined })), videos = x.videos.filter((v) => open.has(v.id)).map((v) => ({ id: v.id, title: "Video" }));
      return { ...x, slides, videos, masked: true, locked: x.slides.length - slides.length + x.videos.length - videos.length };
    });
  }
  // One free chapter card wherever the topic changes, so the same link is not repeated under every section.
  let last = "";
  const linked = shown.map((x) => {
    const c = freeChapter(code ?? "", x.title as string, lesson.title);
    if (!c || c.id === last) return x;
    last = c.id;
    return { ...x, slides: [...x.slides, { ...c, kind: "textbook", art: "", mc: code ?? "" }] };
  });
  return <LessonFlow firstTrial={(tried ?? 0) === 0} cards={cardRows ?? []} lessonNo={lessonNo} lessonTotal={lessonTotal} lockedBy={lockedBy} sections={linked as never} sectionsDone={(sprog ?? []).map((r) => r.section_id)} lessonId={lesson.id} title={lesson.title} body={lesson.body || (lesson.title.startsWith("Clinical Level") ? "**This is a clinical level.** It tests the last five lessons with clinical cases only: injuries, signs, nerve and vessel damage and what you would do. You need 70 percent to pass and unlock the next lessons. Revise the lessons before you start." : lesson.title.startsWith("Final Boss") ? "**This is the final boss.** It mixes everything in this module, including clinical cases. You need 70 percent to pass." : "Add approved class content here.")} objectives={lesson.objectives ?? []}
    sourceRef={lesson.source_ref} isSample={lesson.is_sample} courseSlug={course?.slug ?? null} backHref={backTo ?? (course ? `/learn?c=${course.slug}&m=${lesson.module_id}&l=${lesson.id}` : "/learn")} questions={questions} saved={(qstate as QuizState | null) ?? null} ticks={(chk?.ticks as Record<string, boolean> | undefined) ?? {}} alreadyDone={!!done} hearts={hearts.hearts} nextIn={hearts.next_in} />;
}
