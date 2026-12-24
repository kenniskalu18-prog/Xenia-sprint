import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { OnboardingForms } from "./forms";

export const metadata = { title: "Get started" };
export default async function Onboarding() {
  const { sb, profile } = await requireUser();
  if (profile.onboarded) redirect("/learn");
  const { data: courses } = await sb.from("courses").select("id,title,description,color").order("position");
  const { data: hasPhone } = await sb.rpc("has_phone");
  return (
    <main id="main" className="max-w-md mx-auto p-5 space-y-5">
      <OnboardingForms hasCohort={!!profile.cohort_id} courses={courses ?? []} needPhone={hasPhone === false} />
    </main>
  );
}
