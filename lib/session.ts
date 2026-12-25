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
  const load = () => Promise.all([
    sb.from("profiles").select("*").eq("id", user.id).single(),
    sb.from("user_roles").select("role").eq("user_id", user.id),
  ]);
  let [{ data: profile, error: perr }, { data: roleRows, error: guard }] = await load();
  if (guard && /from your email/i.test(guard.message)) redirect("/auth/reconfirm");
  // A busy database answers with an error and no row. Ask once more, then say so plainly instead of crashing on an empty profile.
  if (!profile && perr?.code !== "PGRST116") { await new Promise((r) => setTimeout(r, 600)); [{ data: profile, error: perr }, { data: roleRows, error: guard }] = await load(); }
  if (!profile) { if (perr?.code === "PGRST116") redirect("/login"); throw new Error("Xenia Sprint is busy for a moment. Try again."); }
  const roles = (roleRows ?? []).map((r) => r.role as string);
  return { sb, user, profile, roles, isStaff: roles.some((r) => r !== "student"), isAdmin: roles.some((r) => r === "admin" || r === "super_admin") };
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

/** Whole days since the user last completed a lesson (0 if today, 0 if never). */
export const getIdleDays = cache(async (): Promise<number> => {
  const { sb, user } = await requireUser();
  const { data } = await sb.from("daily_activity").select("day").eq("user_id", user.id).gt("lessons", 0).order("day", { ascending: false }).limit(1);
  const d = data?.[0]?.day as string | undefined;
  if (!d) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(d + "T00:00:00Z").getTime()) / 86400000) - 1);
});
