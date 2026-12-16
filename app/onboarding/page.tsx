import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Bee } from "@/components/Bee";
import { OnboardingForms } from "./forms";

export const metadata = { title: "Get started" };
export default async function Onboarding() {
  const { sb, profile } = await requireUser();
  if (profile.onboarded) redirect("/home");
  const { data: courses } = await sb.from("courses").select("id,title,description,color").order("position");
  return (
    <main id="main" className="max-w-lg mx-auto p-4 space-y-5">
      <div className="flex items-center gap-3"><Bee pose="welcome" size={72} /><div><h1 className="text-2xl font-black">Let&apos;s set you up</h1>
        <p className="text-sm text-muted">Two quick steps. You can change your courses and goal later.</p></div></div>
      <OnboardingForms hasCohort={!!profile.cohort_id} courses={courses ?? []} />
    </main>
  );
}
