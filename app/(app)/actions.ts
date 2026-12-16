"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

export async function submitQuizAction(lessonId: string, answers: Record<string, string>) {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("submit_quiz", { p_lesson: lessonId, p_answers: answers });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { data };
}
export async function completeLessonAction(lessonId: string) {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("complete_lesson", { p_lesson: lessonId });
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { data };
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
