import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { plansOn } from "@/lib/pay/planServer";
import type { MyPlan } from "@/lib/pay/plans";

// Distraction-free: no tab bar while reading and answering.
export default async function LessonLayout({ children }: { children: React.ReactNode }) {
  const { sb, profile, isStaff } = await requireUser();
  if (!profile.onboarded) redirect("/onboarding");
  if (!isStaff && plansOn() && ((await sb.rpc("my_plan")).data as MyPlan | null)?.state === "locked") redirect("/plans");
  return <main id="main" className="min-h-dvh">{children}</main>;
}
