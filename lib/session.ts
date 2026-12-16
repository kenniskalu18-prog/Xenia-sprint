import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

/** Cached per request: layout and page share one lookup. Uses getClaims (local JWT check, no extra network round trip). */
export const requireUser = cache(async () => {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) redirect("/login");
  const user = { id: id as string, email: data?.claims?.email as string | undefined };
  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    sb.from("profiles").select("*").eq("id", user.id).single(),
    sb.from("user_roles").select("role").eq("user_id", user.id),
  ]);
  const roles = (roleRows ?? []).map((r) => r.role as string);
  return { sb, user, profile: profile!, roles, isStaff: roles.some((r) => r !== "student"), isAdmin: roles.some((r) => r === "admin" || r === "super_admin") };
});

export type Stats = { total_xp: number; current_streak: number; best_streak: number; week_xp: number; today_lessons: number; daily_goal: number; goal_met: boolean; timezone: string };
export const getStats = cache(async (): Promise<Stats | null> => {
  const { sb } = await requireUser();
  const { data } = await sb.rpc("my_stats");
  return (data as Stats) ?? null;
});

export type Hearts = { hearts: number; next_in: number };
/** Lives: 5 max, one regenerates every 20 minutes (computed server-side). */
export const getHearts = cache(async (): Promise<Hearts> => {
  const { sb } = await requireUser();
  const { data } = await sb.rpc("my_hearts");
  return (data as Hearts) ?? { hearts: 5, next_in: 0 };
});
