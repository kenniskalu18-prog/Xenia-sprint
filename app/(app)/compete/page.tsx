import { requireUser } from "@/lib/session";
import { CompeteTabs } from "@/components/CompeteTabs";
import { LeagueBoard } from "@/components/LeagueBoard";

export const metadata = { title: "Compete" };
export default async function Compete() {
  const { profile } = await requireUser();
  return (<div className="max-w-xl mx-auto space-y-6">
    <CompeteTabs on="general" inClass={!!profile.cohort_id} />
    <LeagueBoard />
  </div>);
}
