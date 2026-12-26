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
export type QuizState = { qids: string[]; status: Record<string, "ok" | "bad">; total: number; correct: number; setback?: { moved: number; harder?: number; from_pct: number; to_pct: number } | null };
/** Start a quiz, or pick up the saved one. fresh = discard saved progress and draw a new deck. */
export async function quizStartAction(lessonId: string, fresh = false): Promise<{ state?: QuizState; error?: string }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("quiz_start", { p_lesson: lessonId, p_fresh: fresh });
  return error || !data ? { error: error?.message ?? "Could not start the quiz." } : { state: data as QuizState };
}
export async function quizSetbackAction(lessonId: string, reason: string): Promise<{ state?: QuizState | null; error?: string }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("quiz_setback", { p_lesson: lessonId, p_n: 10, p_reason: reason });
  return error ? { error: error.message } : { state: (data as QuizState | null) ?? null };
}
export async function quizHarderAction(lessonId: string, questionId: string): Promise<{ state?: QuizState | null; error?: string }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("quiz_harder", { p_lesson: lessonId, p_question: questionId });
  return error ? { error: error.message } : { state: (data as QuizState | null) ?? null };
}
export type Answered = { correct: boolean; correct_option_id: string; explanation: string; hearts?: number; next_in?: number; state: QuizState; xp?: number; streak_xp?: number };
export async function quizAnswerAction(lessonId: string, questionId: string, optionId: string): Promise<{ data?: Answered; error?: string; outOfHearts?: boolean }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("quiz_answer", { p_lesson: lessonId, p_question: questionId, p_option: optionId });
  if (error) return { error: error.message, outOfHearts: error.message.includes("out of hearts") };
  if (((data as Answered | null)?.xp ?? 0) > 0) revalidatePath("/", "layout");
  return { data: data as Answered };
}
export async function quizTimeoutAction(lessonId: string, questionId: string): Promise<{ data?: Answered; error?: string; outOfHearts?: boolean }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("quiz_timeout", { p_lesson: lessonId, p_question: questionId });
  if (error) return { error: error.message, outOfHearts: error.message.includes("out of hearts") };
  return { data: data as Answered };
}
export async function quizViolationAction(lessonId: string, reason: string): Promise<{ hearts?: number; next_in?: number; error?: string }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("quiz_violation", { p_lesson: lessonId, p_reason: reason });
  if (error) return { error: error.message };
  const d = data as { hearts?: number; next_in?: number } | null;
  return { hearts: d?.hearts, next_in: d?.next_in };
}
export async function quizFinishAction(lessonId: string) {
  const sb = await supabaseServer();
  return withNewBadges(sb, async () => await sb.rpc("quiz_finish", { p_lesson: lessonId }));
}
export async function saveChecksAction(lessonId: string, ticks: Record<string, boolean>) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Sign in again." };
  const clean: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(ticks).slice(0, 200)) if (v === true && k.length < 80) clean[k] = true;
  const { error } = await sb.from("check_progress").upsert({ user_id: user.id, lesson_id: lessonId, ticks: clean, updated_at: new Date().toISOString() });
  return error ? { error: "Could not save." } : { ok: true };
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
  }).eq("id", user.id);
  revalidatePath("/", "layout");
}
export async function setGeneralVisibilityAction(visible: boolean): Promise<boolean> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return false;
  const { error } = await sb.from("profiles").update({ show_on_general: !!visible }).eq("id", user.id);
  if (error) return false;
  revalidatePath("/", "layout");
  return true;
}
export async function setLeaderboardVisibilityAction(visible: boolean): Promise<boolean> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return false;
  const { error } = await sb.from("profiles").update({ show_on_leaderboards: !!visible }).eq("id", user.id);
  if (error) return false;
  revalidatePath("/", "layout");
  return true;
}

export async function setFeedSharingAction(on: boolean): Promise<boolean> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return false;
  const { error } = await sb.from("profiles").update({ share_feed: !!on }).eq("id", user.id);
  if (error) return false;
  revalidatePath("/", "layout");
  return true;
}

export async function setPrivateAccountAction(on: boolean): Promise<boolean> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return false;
  const { error } = await sb.from("profiles").update({ is_private: !!on }).eq("id", user.id);
  if (error) return false;
  revalidatePath("/", "layout");
  return true;
}

export type Checked = { correct: boolean; correct_option_id: string; explanation: string; hearts?: number; next_in?: number };

export type PracticeResult = { correct: boolean; correct_option_id: string; explanation: string; progress: number; asked: number; done: boolean; earned: boolean; hearts: number; next_in: number };
export async function practiceAnswerAction(questionId: string, optionId: string | null): Promise<PracticeResult | null> {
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
export type XGrade = { correct: boolean; key: unknown; explanation: string; option: string };
/** Check an answer of one of the newer question styles (select all, true/false set, match, type, fill, order, sort). */
export async function gradeXAction(questionId: string, response: unknown): Promise<XGrade | null> {
  const sb = await supabaseServer();
  const { data } = await sb.rpc("grade_x", { p_question: questionId, p_resp: response as never });
  return (data as XGrade | null) ?? null;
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

/** Optional: join a class with an invite code. Only affects the class leaderboard. */
export async function joinClassAction(_: { error?: string; ok?: boolean; pending?: boolean } | undefined, fd: FormData): Promise<{ error?: string; ok?: boolean; pending?: boolean }> {
  const sb = await supabaseServer();
  const code = String(fd.get("code") ?? "").trim();
  if (!code) return { error: "Enter your class code." };
  const { data, error } = await sb.rpc("redeem_invite", { p_code: code });
  if (error) return { error: error.message.includes("invalid") ? "That class code is not valid or has expired." : error.message.includes("different") ? "You are already in a class." : "Could not join. Try again." };
  revalidatePath("/", "layout");
  return data ? { ok: true } : { ok: true, pending: true };
}

/** Create your own class with your own code and join rule. */
export async function createClassAction(_: { error?: string; ok?: boolean } | undefined, fd: FormData): Promise<{ error?: string; ok?: boolean }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("create_class", { p_name: String(fd.get("name") ?? ""), p_code: String(fd.get("code") ?? ""), p_approval: fd.get("approval") === "on", p_school: String(fd.get("school") ?? "") || null });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function answerRequestAction(id: string, accept: boolean): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("answer_join_request", { p_request: id, p_accept: accept });
  if (error) return { error: "Could not save your answer." };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function markNotificationsReadAction() {
  const sb = await supabaseServer();
  await sb.rpc("mark_notifications_read");
  revalidatePath("/", "layout");
}

/** Leave the class and carry on with personal study. XP and progress are kept; the class leaderboard no longer shows you. */
export async function leaveClassAction(): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("leave_class");
  if (error) return { error: error.message.includes("own this class") ? "You own this class. Delete it from the class page instead." : "Could not leave the class. Try again." };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function classUpdateAction(cohort: string, name: string, approval: boolean): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("class_update", { p_cohort: cohort, p_name: name, p_approval: approval });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout"); return { ok: true };
}
export async function classSetSchoolAction(cohort: string, school: string): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("class_set_school", { p_cohort: cohort, p_school: school });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout"); return { ok: true };
}
export async function classSetCodeAction(cohort: string, code: string): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("class_set_code", { p_cohort: cohort, p_code: code });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout"); return { ok: true };
}
export async function classRemoveMemberAction(cohort: string, user: string): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("class_remove_member", { p_cohort: cohort, p_user: user });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout"); return { ok: true };
}

export async function classFindUsersAction(cohort: string, q: string): Promise<{ id: string; name: string; avatar: string | null }[]> {
  const sb = await supabaseServer();
  const { data } = await sb.rpc("class_find_users", { p_cohort: cohort, p_q: q });
  return (data ?? []) as { id: string; name: string; avatar: string | null }[];
}
export async function classAddMemberAction(cohort: string, user: string): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("class_add_member", { p_cohort: cohort, p_user: user });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout"); return { ok: true };
}
export async function classSetAdminAction(cohort: string, user: string, admin: boolean): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("class_set_admin", { p_cohort: cohort, p_user: user, p_admin: admin });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout"); return { ok: true };
}
export async function classDeleteAction(cohort: string, password: string): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  const email = u.user?.email;
  if (!email || !password) return { error: "Enter your account password to delete the class." };
  // Check the password on a throwaway client so the real session is untouched.
  const { createClient } = await import("@supabase/supabase-js");
  const probe = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const chk = await probe.auth.signInWithPassword({ email, password });
  if (chk.error) return { error: "That password is not correct." };
  const { error } = await sb.rpc("class_delete", { p_cohort: cohort });
  if (error) return { error: error.message.replace(/^.*?: /, "") };
  revalidatePath("/", "layout"); return { ok: true };
}
export async function classSetAvatarAction(cohort: string, dataUrl: string | null): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("class_set_avatar", { p_cohort: cohort, p_avatar: dataUrl });
  if (error) return { error: "Could not save the class logo." };
  revalidatePath("/", "layout"); return { ok: true };
}

/** Start again from the beginning. The password is checked first, on a throwaway client so the current session is untouched. */
export async function resetAccountAction(password: string) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return { error: "Sign in again." };
  if (!password) return { error: "Enter your password." };
  const { createServerClient } = await import("@supabase/ssr");
  const probe = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { cookies: { getAll: () => [], setAll: () => {} } });
  const { error: pe } = await probe.auth.signInWithPassword({ email: user.email, password });
  if (pe) return { error: "That password is not right." };
  const { error } = await sb.rpc("reset_my_account");
  if (error) return { error: "Could not reset the account. Try again." };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Picture and short description for the lesson that has just unlocked. */
export async function lessonPreviewAction(lessonId: string) {
  const sb = await supabaseServer();
  const { data: l } = await sb.from("lessons").select("title,thumb,body").eq("id", lessonId).maybeSingle();
  if (!l) return { error: "Not found" };
  let text = (l.body as string | null) ?? "";
  if (text.replace(/\W/g, "").length < 40) {
    const { data: s } = await sb.from("lesson_sections").select("body").eq("lesson_id", lessonId).order("position").limit(1).maybeSingle();
    text = (s?.body as string | null) ?? text;
  }
  const clean = text.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[#*_>`|-]+/g, " ").replace(/\s+/g, " ").trim();
  const short = clean.length > 190 ? clean.slice(0, 190).replace(/\s+\S*$/, "") + "…" : clean;
  return { title: l.title as string, thumb: (l.thumb as string | null) ?? null, text: short };
}

export async function videoLikeAction(videoId: string, like: boolean): Promise<{ ok?: boolean; error?: string }> {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(videoId)) return { error: "Bad video." };
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Sign in again." };
  const r = like ? await sb.from("video_likes").upsert({ video_id: videoId, user_id: user.id }) : await sb.from("video_likes").delete().eq("video_id", videoId).eq("user_id", user.id);
  return r.error ? { error: "Could not save." } : { ok: true };
}
export async function videoCommentAction(videoId: string, body: string): Promise<{ ok?: boolean; error?: string }> {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(videoId)) return { error: "Bad video." };
  const t = body.trim().slice(0, 500);
  if (!t) return { error: "Write something first." };
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Sign in again." };
  const { error } = await sb.from("video_comments").insert({ video_id: videoId, user_id: user.id, body: t });
  return error ? { error: "Could not post." } : { ok: true };
}
export async function videoCommentDeleteAction(id: string): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Sign in again." };
  const { error } = await sb.from("video_comments").delete().eq("id", id).eq("user_id", user.id);
  return error ? { error: "Could not delete." } : { ok: true };
}

export type LibCard = { id: string; front: string; back: string; image?: string | null; image_back?: string | null; section_id?: string | null };
/** Every flashcard of one lesson, for the library Cards tab. */
export async function libraryFlashAction(lessonId: string): Promise<LibCard[]> {
  if (!/^[0-9a-f-]{36}$/i.test(lessonId)) return [];
  const sb = await supabaseServer();
  const { data } = await sb.from("flashcards").select("id,front,back,image,image_back,section_id").eq("lesson_id", lessonId).order("position").limit(400);
  return (data as LibCard[] | null) ?? [];
}

/** Tick or untick a library item (video, slides, textbook) for the signed-in learner. */
export async function setLibraryDoneAction(key: string, code: string | null, done: boolean): Promise<{ error?: string }> {
  if (!/^[\w.:-]{3,200}$/.test(key)) return { error: "Bad item" };
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims(); const uid = data?.claims?.sub as string | undefined;
  if (!uid) return { error: "Sign in" };
  if (done) { const { error } = await sb.from("library_progress").upsert({ user_id: uid, item_key: key, module_code: code }, { onConflict: "user_id,item_key", ignoreDuplicates: true }); return error ? { error: error.message } : {}; }
  const { error } = await sb.from("library_progress").delete().eq("user_id", uid).eq("item_key", key);
  return error ? { error: error.message } : {};
}
/** A video finished or a slide deck opened from inside a lesson counts as library progress for that lesson's module. */
export async function markLessonProgressAction(lessonId: string, key: string): Promise<{ error?: string }> {
  if (!/^[\w.:-]{3,200}$/.test(key) || !/^[0-9a-f-]{36}$/i.test(lessonId)) return { error: "Bad item" };
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims(); const uid = data?.claims?.sub as string | undefined;
  if (!uid) return { error: "Sign in" };
  const { data: l } = await sb.from("lessons").select("modules(code)").eq("id", lessonId).maybeSingle();
  const m = (l as { modules?: { code?: string } | { code?: string }[] } | null)?.modules; const code = (Array.isArray(m) ? m[0]?.code : m?.code) ?? null;
  const { error } = await sb.from("library_progress").upsert({ user_id: uid, item_key: key, module_code: code }, { onConflict: "user_id,item_key" });
  return error ? { error: error.message } : {};
}
/** Remember how many items a module's library holds, so the library home can show a percentage. */
export async function saveLibraryTotalAction(code: string, total: number): Promise<void> {
  if (!code || !Number.isFinite(total) || total < 0) return;
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims(); const uid = data?.claims?.sub as string | undefined;
  if (!uid) return;
  await sb.from("library_totals").upsert({ user_id: uid, module_code: code, total: Math.floor(total) }, { onConflict: "user_id,module_code" });
}

export async function sendFeedbackAction(_: unknown, fd: FormData): Promise<{ ok?: boolean; error?: string }> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { error: "Sign in first." };
  const message = String(fd.get("message") ?? "").trim();
  if (message.length < 3) return { error: "Write a few words first." };
  const { error } = await sb.from("app_feedback").insert({ message: message.slice(0, 2000) });
  return error ? { error: "Could not send. Try again." } : { ok: true };
}

/** Review (+5 XP, first two passes of a lesson) and Legendary (+20 XP, once ever) replays of a finished lesson. The server checks the lesson is done and the score. */
export async function replayAwardAction(lessonId: string, mode: "review" | "legendary", good: number, total: number): Promise<{ xp: number; passed: boolean } | null> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("replay_award", { p_lesson: lessonId, p_mode: mode, p_good: good, p_total: total });
  if (error || !data) return null;
  revalidatePath("/learn");
  return data as { xp: number; passed: boolean };
}

/** Unit jump: a strict test (at least 90%) marks every earlier lesson of the module as done, with no XP. */
export async function jumpAction(targetLessonId: string, good: number, total: number): Promise<{ xp: number; passed: boolean } | null> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("jump_to_lesson", { p_target: targetLessonId, p_good: good, p_total: total });
  if (error || !data) return null;
  revalidatePath("/learn");
  return { xp: 0, passed: !!(data as { passed?: boolean }).passed };
}

/** Legendary costs 2 coins a question. Returns the coins left, or ok:false when there are not enough. */
export async function legendaryChargeAction(): Promise<{ ok: boolean; gold: number }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("legendary_charge", { p_cost: 2 });
  if (error || !data) return { ok: false, gold: 0 };
  return data as { ok: boolean; gold: number };
}
/** Buy coins with diamonds so a Legendary run can go on. */
export async function legendaryRefillAction(pack: "small" | "full"): Promise<{ ok: boolean; gold?: number; gems?: number; why?: string }> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("legendary_refill", { p_pack: pack });
  if (error || !data) return { ok: false, why: "Could not refill. Try again." };
  revalidatePath("/shop");
  return data as { ok: boolean; gold?: number; gems?: number; why?: string };
}
/** A Legendary run that ends early still earns some XP for how far it got. */
export async function legendaryPartialAction(lessonId: string, answered: number, total: number): Promise<{ xp: number; passed: boolean } | null> {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("legendary_partial", { p_lesson: lessonId, p_answered: answered, p_total: total });
  if (error || !data) return null;
  revalidatePath("/learn");
  return { xp: (data as { xp: number }).xp, passed: false };
}

export async function setLeagueVisibilityAction(visible: boolean): Promise<boolean> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return false;
  const { error } = await sb.from("profiles").update({ show_league: !!visible }).eq("id", user.id);
  if (error) return false;
  revalidatePath("/", "layout");
  return true;
}
