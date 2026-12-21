import Link from "next/link";
import { requireUser } from "@/lib/session";
import { MonthBadge, MONTH_GOAL } from "@/components/MonthBadge";

export const metadata = { title: "Monthly badges" };
export default async function MonthlyBadges() {
  const { sb, profile } = await requireUser();
  const { data } = await sb.rpc("my_month_xp");
  const xp = new Map(((data as { ym: string; xp: number }[] | null) ?? []).map((r) => [r.ym, r.xp]));
  const now = new Date(); const y0 = new Date(profile.created_at as string).getFullYear(); const years: number[] = [];
  for (let y = now.getFullYear(); y >= Math.min(y0, now.getFullYear()); y--) years.push(y);
  return (<div className="max-w-xl mx-auto space-y-6">
    <div className="relative flex items-center justify-center h-10"><Link href="/profile" aria-label="Back" className="absolute left-0 h-10 w-10 grid place-items-center text-muted"><span aria-hidden className="set-chev" style={{ rotate: "135deg", marginLeft: 3 }} /></Link><h1 className="text-lg">Monthly badges</h1></div>
    <p className="text-sm font-semibold text-muted text-center">Earn {MONTH_GOAL.toLocaleString("en-GB")} XP in a month to win that month&apos;s badge.</p>
    {years.map((y) => (<section key={y} className="space-y-3"><h2 className="text-2xl">{y} badges</h2>
      <ul className="grid grid-cols-3 gap-y-5">{Array.from({ length: 12 }, (_, m) => { const k = `${y}-${String(m + 1).padStart(2, "0")}`; const future = y === now.getFullYear() && m > now.getMonth();
        return <li key={k} className="grid justify-items-center"><Link href={`/profile/badges/${k}`} aria-label={`${y}-${m + 1} badge`}><MonthBadge month={m} year={y} xp={xp.get(k) ?? 0} size={92} future={future} /></Link></li>; })}</ul></section>))}
  </div>);
}
