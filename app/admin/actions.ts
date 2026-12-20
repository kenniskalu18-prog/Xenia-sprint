"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { clampPrize } from "@/lib/logic";
import { createClient } from "@supabase/supabase-js";

const TABLES = ["courses", "modules", "lessons", "questions"] as const;
const STATUSES = ["draft", "in_review", "approved", "published", "archived"];
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const n = (fd: FormData, k: string, d = 0) => (Number.isFinite(Number(fd.get(k))) ? Number(fd.get(k)) : d);
async function ctx() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) throw new Error("Sign in again.");
  return { sb, user };
}
const done = () => revalidatePath("/admin", "layout");
export type R = { error?: string; ok?: string } | undefined;
const res = (error: { message: string } | null, ok = "Saved."): R => (error ? { error: error.message } : (done(), { ok }));

export async function createCourse(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx(); const title = s(fd, "title");
  const slug = s(fd, "slug").toLowerCase().replace(/[^a-z0-9-]+/g, "-") || title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return res((await sb.from("courses").insert({ title, slug, description: s(fd, "description"), color: s(fd, "color") || "#D6AD18", position: n(fd, "position") })).error, "Course created as draft.");
}
export async function createModule(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  return res((await sb.from("modules").insert({ course_id: s(fd, "course_id"), title: s(fd, "title"), position: n(fd, "position") })).error, "Module created as draft.");
}
export async function createLesson(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  return res((await sb.from("lessons").insert({ module_id: s(fd, "module_id"), title: s(fd, "title"), position: n(fd, "position"), body: "Add approved class content here." })).error, "Lesson created as draft.");
}
export async function updateLesson(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  const prereq = s(fd, "prerequisite");
  const { data, error } = await sb.from("lessons").update({
    title: s(fd, "title"), body: String(fd.get("body") ?? ""), position: n(fd, "position"), source_ref: s(fd, "source_ref"),
    objectives: String(fd.get("objectives") ?? "").split("\n").map((x) => x.trim()).filter(Boolean), prerequisite_lesson_id: prereq || null,
  }).eq("id", s(fd, "id")).select("id");
  if (!error && !data?.length) return { error: "Not saved: published or approved content can only be edited by an administrator. Unpublish it first." };
  return res(error);
}
export async function setStatus(_: R, fd: FormData): Promise<R> {
  const { sb, user } = await ctx();
  const table = s(fd, "table"), id = s(fd, "id"), status = s(fd, "status"), comment = s(fd, "comment");
  if (!TABLES.includes(table as never) || !STATUSES.includes(status)) return { error: "Invalid request." };
  const { data, error } = await sb.from(table).update({ status }).eq("id", id).select("id");
  if (error) return { error: error.message };
  if (!data?.length) return { error: "You do not have permission to change this item in its current state." };
  if (fd.get("review")) await sb.from("content_reviews").insert({ item_type: table.slice(0, -1), item_id: id, reviewer_id: user.id, decision: status === "draft" ? "rejected" : "approved", comment });
  return res(null, `Status set to ${status.replace("_", " ")}.`);
}
export async function createQuestion(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  const opts = ["a", "b", "c", "d"].map((k) => s(fd, "opt_" + k)).filter(Boolean);
  const correct = n(fd, "correct", -1);
  if (!s(fd, "stem") || opts.length < 2 || correct < 0 || correct >= opts.length) return { error: "Add a question, at least two options, and mark the correct one (it must be a filled option)." };
  const { data: q, error } = await sb.from("questions").insert({ lesson_id: s(fd, "lesson_id"), stem: s(fd, "stem"), difficulty: n(fd, "difficulty", 2), topic: s(fd, "topic"), source_ref: s(fd, "source_ref") }).select("id").single();
  if (error) return { error: error.message };
  const { data: os, error: e2 } = await sb.from("question_options").insert(opts.map((text, position) => ({ question_id: q.id, text, position }))).select("id,position");
  if (e2) return { error: e2.message };
  const cid = os.find((o) => o.position === correct)!.id;
  const { error: e3 } = await sb.from("question_answers").insert({ question_id: q.id, correct_option_id: cid, explanation: s(fd, "explanation") });
  return res(e3, "Question added as draft.");
}
export async function deleteQuestion(fd: FormData) {
  const { sb } = await ctx(); await sb.from("questions").delete().eq("id", s(fd, "id")); done();
}
export async function setRole(fd: FormData) {
  const { sb } = await ctx(); await sb.rpc("set_user_role", { p_user: s(fd, "user"), p_role: s(fd, "role"), p_grant: s(fd, "op") === "grant" }); done();
}
export async function setUserStatus(fd: FormData) {
  const { sb } = await ctx(); await sb.from("profiles").update({ status: s(fd, "status") }).eq("id", s(fd, "user")); done();
}
/** Resetting someone is checked twice: type their name exactly as listed, and your own admin password. */
export async function resetUserSafe(user: string, what: "xp" | "all", typedName: string, password: string): Promise<{ ok?: boolean; error?: string }> {
  const { sb, user: me } = await ctx();
  if (!me.email || !password) return { error: "Enter your admin password." };
  const { data: target } = await sb.from("profiles").select("display_name").eq("id", user).maybeSingle();
  if (!target) return { error: "That person was not found." };
  if (typedName.trim().toLowerCase() !== String(target.display_name ?? "").trim().toLowerCase()) return { error: "The name does not match. Type it exactly as it is in the list." };
  // Check the password on a separate, throwaway client so the admin's own session is untouched.
  const chk = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: pe } = await chk.auth.signInWithPassword({ email: me.email, password });
  if (pe) return { error: "That password is not right." };
  const { error } = await sb.rpc("admin_reset_user", { p_user: user, p_what: what });
  if (error) return { error: "Could not reset. " + error.message };
  done(); return { ok: true };
}
export async function removeFromClass(fd: FormData) {
  const { sb } = await ctx(); await sb.rpc("remove_from_class", { p_user: s(fd, "user") }); done();
}
export async function createInvite(_: R, fd: FormData): Promise<R> {
  const { sb, user } = await ctx();
  const code = (s(fd, "code") || crypto.randomUUID().slice(0, 8)).toUpperCase().replace(/[^A-Z0-9-]/g, "");
  const max = n(fd, "max_uses", 0);
  return res((await sb.from("invite_codes").insert({ code, cohort_id: s(fd, "cohort_id"), max_uses: max > 0 ? max : null, created_by: user.id })).error, `Invite code ${code} created.`);
}
export async function toggleInvite(fd: FormData) {
  const { sb } = await ctx(); await sb.from("invite_codes").update({ active: s(fd, "active") === "true" }).eq("id", s(fd, "id")); done();
}
export async function saveSettings(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  const xp_rules = Object.fromEntries(["lesson_complete", "correct_answer", "quiz_complete", "perfect_quiz", "unit_complete"].map((k) => [k, Math.max(0, Math.floor(n(fd, k)))]));
  return res((await sb.from("app_settings").update({ xp_rules, early_start_hour: Math.min(23, Math.max(0, n(fd, "early_start_hour", 8))) }).eq("id", true)).error);
}
export async function createAnnouncement(_: R, fd: FormData): Promise<R> {
  const { sb, user } = await ctx();
  const ins = await sb.from("announcements").insert({ title: s(fd, "title"), body: s(fd, "body"), published: false, created_by: user.id }).select("id").single();
  if (ins.error) return res(ins.error);
  if (fd.get("published") === "on") { const p = await sb.rpc("announcement_publish", { p_id: ins.data.id, p_publish: true }); return res(p.error, "Sent to everyone."); }
  return res(null, "Saved as a draft.");
}
export async function toggleAnnouncement(fd: FormData) {
  const { sb } = await ctx(); await sb.rpc("announcement_publish", { p_id: s(fd, "id"), p_publish: s(fd, "published") === "true" }); done();
}
export async function deleteAnnouncement(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx(); const r = await sb.rpc("announcement_delete", { p_id: s(fd, "id") }); done(); return res(r.error, "Deleted.");
}
export async function resolveReport(fd: FormData) {
  const { sb } = await ctx(); await sb.from("reports").update({ resolved: true }).eq("id", s(fd, "id")); done();
}
export async function resolveUserReport(fd: FormData) {
  const { sb } = await ctx(); await sb.from("user_reports").update({ resolved: s(fd, "on") !== "0" }).eq("id", s(fd, "id")); done();
}
export async function saveAward(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  const type = s(fd, "prize_type"); const requested = n(fd, "value");
  const value = type === "recognition_only" ? 0 : clampPrize(requested);
  if (type !== "recognition_only" && requested > 2000) return { error: "The monthly prize cannot exceed ₦2,000." };
  const status = s(fd, "approval_status") || "pending";
  if (status === "approved" && type !== "recognition_only" && value <= 0) return { error: "Approved cash or data prizes need a value above ₦0 (maximum ₦2,000)." };
  return res((await sb.from("monthly_awards").upsert({
    month: s(fd, "month") + "-01", cohort_id: s(fd, "cohort_id"), winner_id: s(fd, "winner_id") || null, prize_type: type, approved_value_ngn: value,
    approval_status: status, fulfilment_status: s(fd, "fulfilment_status") || "not_started", adjustment_reason: s(fd, "adjustment_reason"),
  }, { onConflict: "month,cohort_id" })).error, "Award record saved and audited.");
}

export async function publishModule(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  const { data, error } = await sb.rpc("publish_module", { p_module: s(fd, "id") });
  if (error) return { error: error.message };
  revalidatePath("/learn"); done();
  return { ok: `Published ${data?.lessons ?? 0} lessons and ${data?.questions ?? 0} questions.` };
}
export async function publishModuleDrafts(_: R, fd: FormData): Promise<R> {
  const { sb } = await ctx();
  const { data, error } = await sb.rpc("publish_module_drafts", { p_module: s(fd, "id") });
  if (error) return { error: error.message };
  revalidatePath("/learn"); done();
  return { ok: `Published ${data?.published ?? 0} draft questions. ${data?.left_unpublished ?? 0} left unpublished.` };
}
export async function archiveSamples(_: R, fd: FormData): Promise<R> {
  void fd; const { sb } = await ctx();
  const { error } = await sb.rpc("archive_sample_content");
  if (error) return { error: error.message };
  revalidatePath("/learn"); done();
  return { ok: "Sample content archived." };
}
