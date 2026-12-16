import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

// Distraction-free: no tab bar while reading and answering.
export default async function LessonLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser();
  if (!profile.onboarded) redirect("/onboarding");
  return <main id="main" className="min-h-dvh">{children}</main>;
}
