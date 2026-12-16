import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";

// Distraction-free practice: answer correctly to earn hearts.
export default async function PracticeLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser();
  if (!profile.onboarded) redirect("/onboarding");
  return <main id="main" className="min-h-dvh">{children}</main>;
}
