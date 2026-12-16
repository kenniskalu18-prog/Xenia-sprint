"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

type Sb = Awaited<ReturnType<typeof supabaseServer>>;
const earnedCodes = async (sb: Sb) => new Set(((await sb.from("user_achievements").select("code")).data ?? []).map((r) => r.code as string));
/** Badges that appeared while `run` was executing (compares the user's badges before and after). */
async function withNewBadges<T>(sb: Sb, run: () => Promise<{ data: T | null; error: { message: string } | null }>) {
  const before = await earnedCodes(sb);
  const { data, error } = await run();
  if (error) return { error: error.message };
  const { data: after } = await sb.from("user_achievements").select("code");
  const fresh = (after ?? []).map((r) => r.code as string).filter((c) => !before.has(c));
  let badges: { code: string; name: string; description: string }[] = [];
  if (fresh.length) badges = (await sb.from("achievements").select("code,name,description").in("code", fresh)).data ?? [];
  revalidatePath("/", "layout");
  return { data, badges };
}
export async function submitQuizAction(lessonId: string, answers: Record<string, string>) {
  const sb = await supabaseServer();
  const res = await withNewBadges(sb, async () => await sb.rpc("submit_quiz", { p_lesson: lessonId, p_answers: answers }));
  if ("data" in res && res.data) {
    return res;
  }
  return res;
}
export async function completeLessonAction(lessonId: string) {
  const sb = await supabaseServer();
  return withNewBadges(sb, async () => await sb.rpc("complete_lesson", { p_lesson: lessonId }));
}
export async function reportQuestionAction(questionId: string, reason: string) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Sign in again." };
  const { error } = await sb.from("reports").insert({ question_id: questionId, reporter_id: user.id, reason: reason.trim().slice(0, 500) });
  return error ? { error: "Could not send the report." } : { ok: true };
}
export async function enrolAction(fd: FormData) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  const id = String(fd.get("course"));
  if (fd.get("op") === "leave") await sb.from("course_enrollments").delete().eq("user_id", user.id).eq("course_id", id);
  else await sb.from("course_enrollments").upsert({ user_id: user.id, course_id: id }, { ignoreDuplicates: true });
  revalidatePath("/", "layout");
}
export async function updateProfileAction(fd: FormData) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return;
  const name = String(fd.get("name")).trim();
  if (name.length < 2 || name.length > 40 || name.includes("@")) return;
  await sb.from("profiles").update({
    display_name: name, daily_goal_lessons: Math.min(10, Math.max(1, Number(fd.get("goal")) || 1)),
    show_on_leaderboards: fd.get("visible") === "on",
  }).eq("id", user.id);
  revalidatePath("/", "layout");
}

export type Checked = { correct: boolean; correct_option_id: string; explanation: string; hearts?: number; next_in?: number };
export async function checkAnswerAction(questionId: string, optionId: string): Promise<Checked | null> {
  const sb = await supabaseServer();
  const { data } = await sb.rpc("check_answer", { p_question: questionId, p_option: optionId });
  const r = (data as Checked | null) ?? null;
  if (r && !r.correct) {
    const { data: h } = await sb.rpc("lose_heart");
    const hh = h as { hearts: number; next_in: number } | null;
    if (hh) { r.hearts = hh.hearts; r.next_in = hh.next_in; }
  }
  return r;
}

export type PracticeResult = { correct: boolean; correct_option_id: string; explanation: string; progress: number; earned: boolean; hearts: number; next_in: number };
export async function practiceAnswerAction(questionId: string, optionId: string): Promise<PracticeResult | null> {
  const sb = await supabaseServer();
  const { data } = await sb.rpc("practice_answer", { p_question: questionId, p_option: optionId });
  return (data as PracticeResult | null) ?? null;
}

/** Free check for section practice: no hearts lost, no XP. */
export async function sectionCheckAction(questionId: string, optionId: string): Promise<Checked | null> {
  const sb = await supabaseServer();
  const { data } = await sb.rpc("check_answer", { p_question: questionId, p_option: optionId });
  return (data as Checked | null) ?? null;
}
export async function setSectionDoneAction(sectionId: string, done: boolean) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Sign in again." };
  const { error } = done
    ? await sb.from("section_progress").upsert({ user_id: user.id, section_id: sectionId }, { ignoreDuplicates: true })
    : await sb.from("section_progress").delete().eq("user_id", user.id).eq("section_id", sectionId);
  return error ? { error: "Could not save." } : { ok: true };
}
