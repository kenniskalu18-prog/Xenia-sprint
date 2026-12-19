import { requireUser } from "@/lib/session";
import { CompeteTabs } from "@/components/CompeteTabs";

export default async function CompeteLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser();
  return (<div className="max-w-xl mx-auto space-y-5">
    <CompeteTabs inClass={!!profile.cohort_id} />
    {children}
  </div>);
}
