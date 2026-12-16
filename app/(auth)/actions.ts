"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string } | undefined;

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email: String(fd.get("email")).trim(), password: String(fd.get("password")) });
  if (error) return { error: "Email or password is not correct." };
  redirect("/learn");
}

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password"));
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL && !process.env.NEXT_PUBLIC_SITE_URL.includes("localhost")
    ? process.env.NEXT_PUBLIC_SITE_URL : `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signUp({ email: String(fd.get("email")).trim(), password, options: { emailRedirectTo: `${origin}/auth/callback` } });
  if (error) return { error: error.message };
  if (data.session) redirect("/onboarding");
  return { message: "Check your email for a confirmation link, then come back to sign in." };
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/");
}
