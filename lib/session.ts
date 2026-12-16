import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export async function requireUser() {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await sb.from("profiles").select("*").eq("id", user.id).single();
  const { data: roleRows } = await sb.from("user_roles").select("role").eq("user_id", user.id);
  const roles = (roleRows ?? []).map((r) => r.role as string);
  return { sb, user, profile: profile!, roles, isStaff: roles.some((r) => r !== "student"), isAdmin: roles.some((r) => r === "admin" || r === "super_admin") };
}
