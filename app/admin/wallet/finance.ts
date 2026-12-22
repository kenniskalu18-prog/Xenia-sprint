import { requireUser } from "@/lib/session";

type Row = { payments: number; revenue: number; customers: number };
export type F = {
  started: string | null;
  revenue: { today: number; week: number; month: number; all: number }; expenses: { month: number; all: number };
  by_plan: Record<string, Row>; active_by_plan: Record<string, number>; customers: Record<string, number>;
  daily: { day: string; in: number; out: number }[];
  recent: { name: string | null; email: string; plan: string; naira: number; status: string; at: string }[];
  spending: { id: string; day: string; label: string; naira: number }[];
};
export const n = (v: number) => `N${Number(v).toLocaleString("en-GB")}`;
export const d = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });

/** The figures, for the super admin only: the database refuses anyone else. */
export async function finance(): Promise<F | null | "denied"> {
  const { sb, roles } = await requireUser();
  if (!roles.includes("super_admin")) return "denied";
  const { data, error } = await sb.rpc("admin_finance");
  return error || !data ? null : (data as F);
}
