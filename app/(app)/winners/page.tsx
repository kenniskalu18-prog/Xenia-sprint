import Link from "next/link";
import { requireUser } from "@/lib/session";
import { WinnersView, type Winners } from "@/components/MonthWinners";

export const metadata = { title: "Winners" };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ sample?: string }> }) {
  const { sb, profile, isStaff } = await requireUser();
  const { sample } = await searchParams;
  let data = (await sb.rpc("month_winners")).data as Winners | null;
  if (sample && isStaff) {   // what it will look like, with your own picture in first place
    const p = profile as { display_name?: string; avatar?: string | null };
    data = { month: new Date().toISOString().slice(0, 8) + "01", rows: [
      { place: 1, name: p.display_name ?? "You", avatar: p.avatar ?? null, xp: 5240, days: 30, coins: 35, gems: 15, is_me: true },
      { place: 2, name: "Second learner", avatar: "bee-welcome", xp: 4310, days: 20, coins: 20, gems: 7, is_me: false },
      { place: 3, name: "Third learner", avatar: "bee-reading", xp: 3890, days: 15, coins: 15, gems: 3, is_me: false }] };
  }
  if (!data?.rows?.length) return <div className="max-w-md mx-auto pt-16 text-center space-y-3"><h1 className="text-2xl font-black">No winners yet</h1><p className="font-semibold text-muted">The first top 3 is announced on the 1st of next month.</p><Link href="/compete" className="btn btn-theme w-full">SEE THE LEADERBOARD</Link></div>;
  return (<div className="space-y-3"><WinnersView data={data} /><Link href="/compete" className="btn btn-theme w-full">SEE THE LEADERBOARD</Link></div>);
}
