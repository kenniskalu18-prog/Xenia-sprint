import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Bee } from "@/components/Bee";
import { OnboardingForms } from "./forms";

export const metadata = { title: "Get started" };
export default async function Onboarding() {
  const { sb, profile } = await requireUser();
  if (profile.onboarded) redirect("/learn");
  const { data: courses } = await sb.from("courses").select("id,title,description,color").order("position");
  return (
    <main id="main" className="max-w-md mx-auto p-5 space-y-5">
      <div className="flex flex-col items-center text-center gap-2"><Bee pose="welcome" size={130} /><h1 className="text-3xl">Let&apos;s set you up</h1>
        <p className="text-sm text-muted font-semibold">One quick step. You can learn on your own right away and join a class later.</p></div>
      <OnboardingForms hasCohort={!!profile.cohort_id} courses={courses ?? []} />
    </main>
  );
}
