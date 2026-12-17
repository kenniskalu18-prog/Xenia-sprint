import { requireUser } from "@/lib/session";
import { Planner } from "@/components/Planner";

export const metadata = { title: "Planner" };

export default async function PlannerPage() {
  const { sb, profile } = await requireUser();
  const { data } = await sb.from("modules").select("code,title").order("code");
  return <Planner userId={profile.id} courses={(data ?? []).map((m) => ({ code: m.code as string, title: m.title as string }))} />;
}
