"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string; verify?: string } | undefined;

async function siteOrigin() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL : `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await supabaseServer();
  const email = String(fd.get("email")).trim();
  const { data, error } = await sb.auth.signInWithPassword({ email, password: String(fd.get("password")) });
  if (error) return { error: /not confirmed/i.test(error.message) ? "Verify your email first. Open the link we sent you, then sign in." : "Email or password is not correct." };
  // Staff accounts: the database refuses a password-only session, so the sign-in is finished from the email.
  const { error: guard } = await sb.from("user_roles").select("role").eq("user_id", data.user.id).limit(1);
  if (guard && /from your email/i.test(guard.message)) {
    await sb.auth.signOut({ scope: "local" });
    const { error: se } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${await siteOrigin()}/auth/callback` } });
    if (se) return { error: /security purposes|rate/i.test(se.message) ? "We sent an email a moment ago. Wait one minute and try again." : "Could not send the confirmation email. Try again." };
    return { verify: email, message: `Confirm it is you. We sent an email to ${email}. Open the link in this same browser, or type the code if the email shows one.` };
  }
  redirect("/learn");
}

export async function confirmCode(prev: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email"));
  const sb = await supabaseServer();
  const { error } = await sb.auth.verifyOtp({ email, token: String(fd.get("code") ?? "").replace(/\s/g, ""), type: "email" });
  if (error) return { verify: email, message: prev?.message, error: "That code is not right or has expired." };
  redirect("/learn");
}

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password"));
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  const phone = String(fd.get("phone") ?? "").replace(/[\s().-]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) return { error: "Enter a phone number we can reach you on, for example 08012345678." };
  const origin = await siteOrigin();
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signUp({ email: String(fd.get("email")).trim(), password, options: { emailRedirectTo: `${origin}/auth/callback`, data: { phone } } });
  if (error) return { error: error.message };
  if (data.session) redirect("/onboarding");
  // No session: the account must be verified from the emailed link before anyone can sign in.
  return { message: `We sent a verification link to ${String(fd.get("email")).trim()}. Open it to verify your account, then sign in. Check your spam folder if you do not see it.` };
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/");
}
