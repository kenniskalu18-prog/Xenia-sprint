"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string } | undefined;

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")).trim(), password: String(fd.get("password")) });
  if (error) return { error: /not confirmed/i.test(error.message) ? "Verify your email first. Open the link we sent you, then sign in." : "Email or password is not correct." };
  redirect("/learn");
}

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password"));
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  const phone = String(fd.get("phone") ?? "").replace(/[\s().-]/g, "");
  if (!/^\+?\d{10,15}$/.test(phone)) return { error: "Enter a phone number we can reach you on, for example 08012345678." };
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL : `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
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
