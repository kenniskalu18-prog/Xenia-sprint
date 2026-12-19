import Link from "next/link";
import { requireUser } from "@/lib/session";
import { LeagueBoard } from "@/components/LeagueBoard";

export const metadata = { title: "Compete" };
export default async function Compete() {
  const { profile } = await requireUser();
  return (<div className="max-w-xl mx-auto space-y-6">
    <LeagueBoard />
    <Link href="/compete/class" className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line px-4 h-16 font-black">
      <span className="flex-1">{profile.cohort_id ? "Class leaderboard" : "Join or create a class"}</span><span className="set-chev" aria-hidden />
    </Link>
  </div>);
}
