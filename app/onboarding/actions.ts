"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import type { FormState } from "@/app/(auth)/actions";

export async function joinCohort(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await supabaseServer();
  const { error } = await sb.rpc("redeem_invite", { p_code: String(fd.get("code")) });
  if (error) return { error: error.message.includes("invalid") ? "That invite code is not valid or has expired." : error.message };
  redirect("/onboarding");
}

/** Saves the name as soon as it is typed, so a stalled or reloaded sign-up never leaves an account called "Scholar-xxxxx". */
export async function saveOnboardName(raw: string): Promise<boolean> {
  try {
    const name = String(raw).trim();
    if (name.length < 2 || name.length > 40 || name.includes("@")) return false;
    const sb = await supabaseServer();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return false;
    const { error } = await sb.from("profiles").update({ display_name: name }).eq("id", user.id);
    return !error;
  } catch { return false; }
}

export async function finishOnboarding(_: FormState, fd: FormData): Promise<FormState> {
  try { return await finishInner(fd); } catch (e) {
    if (e && typeof e === "object" && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw e;
    return { error: "Xenia Sprint is busy for a moment. Your answers are kept: tap the button again." };
  }
}

async function finishInner(fd: FormData): Promise<FormState> {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const name = String(fd.get("name")).trim();
  if (name.length < 2 || name.length > 40) return { error: "Choose a display name between 2 and 40 characters." };
  if (name.includes("@")) return { error: "Display names are public. Please do not use an email address." };
  const code = String(fd.get("class_code") ?? "").trim();
  // Save the name first: the class request and the referral both tell someone who you are.
  const { error: ne } = await sb.from("profiles").update({ display_name: name }).eq("id", user.id);
  if (ne) return { error: ne.message };
  if (code) { const { error: ce } = await sb.rpc("redeem_invite", { p_code: code }); if (ce && !ce.message.includes("different")) return { error: "That class code is not valid or has expired. Clear it to learn on your own, or check it with your course team." }; }
  const referral = String(fd.get("referral") ?? "").trim();
  if (referral) { const { data: ok } = await sb.rpc("invite_accept", { p_username: referral }); if (!(ok as { ok?: boolean } | null)?.ok) return { error: "That referral code was not found. Check it with your friend, or clear it to continue." }; }
  const school = String(fd.get("school") ?? "").trim().slice(0, 80);
  const courses = fd.getAll("courses").map(String);
  if (!courses.length) return { error: "Pick at least one course." };
  const goal = Math.min(10, Math.max(1, Number(fd.get("goal")) || 1));
  const study = String(fd.get("study") ?? "").trim().slice(0, 80);
  if (study.length < 2) return { error: "Choose the course you are studying." };
  const { error: se } = await sb.from("user_courses").upsert({ user_id: user.id, course: study });
  if (se) return { error: "Your course could not be saved. Please try again." };
  const phone = String(fd.get("phone") ?? "").trim();
  if (phone) { const { data: saved } = await sb.rpc("set_phone", { p_phone: phone }); if (saved !== true) return { error: "Check your phone number and try again, for example 08012345678." }; }
  const { error } = await sb.from("profiles").update({ display_name: name, school: school.length >= 2 ? school : null, show_school: fd.get("show_school") !== "0", daily_goal_lessons: goal, avatar: String(fd.get("avatar") || `bee-${["welcome", "study", "celebrate", "encourage", "congrats", "sprint"][Math.floor(Math.random() * 6)]}`), onboarded: true, onboarding_answers: { why: fd.getAll("why").map(String).slice(0, 8), level: String(fd.get("level") ?? ""), recall: String(fd.get("recall") ?? "") } }).eq("id", user.id);
  if (error) return { error: error.message };
  const { error: e2 } = await sb.from("course_enrollments").upsert(courses.map((course_id) => ({ user_id: user.id, course_id })), { ignoreDuplicates: true });
  if (e2) return { error: e2.message };
  redirect("/learn?welcome=1");
}
