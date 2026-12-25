"use server";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import { withTimeout } from "@/lib/supabase/timeout";

/** Sends emails whose link works in whichever browser opens it (no secret has to be waiting in this one). */
const mailer = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { global: { fetch: withTimeout }, auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false } });

// Remembers that a code was sent, so the code box is still there if the phone reloads the page.
const PENDING = "xs_verify";
// Same for a new account waiting for its confirmation link, so a trip to the mail app does not bring the person back to an empty sign-up form.
const SIGNUP = "xs_signup";

export type FormState = { error?: string; message?: string; verify?: string; kind?: "signup" } | undefined;

const rememberSignup = async (email: string) => (await cookies()).set(SIGNUP, email, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 3600 });
const remember = async (email: string) => (await cookies()).set(PENDING, email, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 900 });

async function siteOrigin() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL : `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await supabaseServer();
  const email = String(fd.get("email")).trim();
  const { data, error } = await sb.auth.signInWithPassword({ email, password: String(fd.get("password")) });
  if (error && /not confirmed/i.test(error.message)) {
    await mailer().auth.resend({ type: "signup", email, options: { emailRedirectTo: `${await siteOrigin()}/auth/callback` } });
    return { verify: email, kind: "signup", message: `Confirm your email first. We sent a link to ${email}. Tap it, then sign in.` };
  }
  if (error) return { error: "Email or password is not correct." };
  // The database refuses a password-only session, so the sign-in is finished from the email.
  const { error: guard } = await sb.from("user_roles").select("role").eq("user_id", data.user.id).limit(1);
  if (guard && /from your email/i.test(guard.message)) {
    await sb.auth.signOut({ scope: "local" });
    const { error: se } = await mailer().auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${await siteOrigin()}/auth/callback` } });
    // "Too soon" means an email went out a moment ago, so go to the code box for that one.
    const soon = !!se && /security purposes|only request this after/i.test(se.message);
    if (se && !soon) return { error: /rate/i.test(se.message) ? "Too many emails for now. Try again in a little while." : "Could not send the confirmation email. Try again." };
    await remember(email);
    return { verify: email, message: `Confirm it is you. We sent an email to ${email}. Tap the button in it. If the email shows a code, you can type it here instead.` };
  }
  (await cookies()).delete(SIGNUP);
  redirect("/learn");
}

export async function confirmCode(prev: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email"));
  const sb = await supabaseServer();
  const { error } = await sb.auth.verifyOtp({ email, token: String(fd.get("code") ?? "").replace(/\D/g, ""), type: "email" });
  if (!error) (await cookies()).delete(PENDING);
  if (error) return { verify: email, message: prev?.message, error: "That is not the code from the newest email. In Gmail, open the last message in the thread and use that code." };
  redirect("/learn");
}

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password"));
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  const phone = String(fd.get("phone") ?? "").replace(/[\s().-]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) return { error: "Enter a phone number we can reach you on, for example 08012345678." };
  const origin = await siteOrigin();
  const email = String(fd.get("email")).trim();
  const { data, error } = await mailer().auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/auth/callback`, data: { phone } } });
  // "Too soon" means an email for this address went out less than a minute ago, so go to the code box for that one.
  if (error && /security purposes|only request this after/i.test(error.message)) {
    await rememberSignup(email);
    return { verify: email, kind: "signup", message: `A confirmation link has already gone to ${email}. Tap it, then sign in.` };
  }
  if (error) return { error: /rate/i.test(error.message) ? "Too many emails for now. Try again in a little while." : error.message };
  // Supabase answers "fine" for an address that already has an account, and sends nothing. Say so.
  if (data.user && data.user.identities?.length === 0) return { error: "This email already has an account. Tap Sign in below, or use Forgot password." };
  await rememberSignup(email);
  return { verify: email, kind: "signup", message: `We sent a confirmation link to ${email}. Tap it, then sign in.` };
}

export async function resendCode(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email")), emailRedirectTo = `${await siteOrigin()}/auth/callback`;
  const { error } = fd.get("kind") === "signup"
    ? await mailer().auth.resend({ type: "signup", email, options: { emailRedirectTo } })
    : await mailer().auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo } });
  if (error) return { error: /security purposes|only request this after|rate/i.test(error.message) ? "Wait a minute, then ask again." : "Could not send it. Try again." };
  return { message: "Sent again. Open the newest email." };
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/");
}

export async function restartSignIn() {
  (await cookies()).delete(PENDING);
  redirect("/login");
}

export async function restartSignup() {
  (await cookies()).delete(SIGNUP);
  redirect("/signup");
}
