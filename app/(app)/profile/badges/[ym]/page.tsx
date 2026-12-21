import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { MonthBadge, MONTH_GOAL, MONTHS, MONTH_TONE, MONTH_CHAR } from "@/components/MonthBadge";
import { Mascot } from "@/components/Mascot";

export const metadata = { title: "Monthly badge" };
export default async function BadgePage({ params }: { params: Promise<{ ym: string }> }) {
  const { ym } = await params;
  const m = /^(\d{4})-(\d{2})$/.exec(ym); if (!m) notFound();
  const y = Number(m[1]); const mo = Number(m[2]) - 1; if (mo < 0 || mo > 11) notFound();
  const { sb } = await requireUser();
  const { data } = await sb.rpc("my_month_xp");
  const xp = ((data as { ym: string; xp: number }[] | null) ?? []).find((r) => r.ym === ym)?.xp ?? 0;
  const now = new Date(); const isNow = now.getFullYear() === y && now.getMonth() === mo; const future = y > now.getFullYear() || (y === now.getFullYear() && mo > now.getMonth());
  const earned = xp >= MONTH_GOAL; const [lo, hi] = MONTH_TONE[mo]; const pct = Math.min(100, Math.round((xp / MONTH_GOAL) * 100));
  const daysLeft = isNow ? new Date(y, mo + 1, 0).getDate() - now.getDate() + 1 : 0; const perDay = isNow && !earned && daysLeft > 0 ? Math.ceil((MONTH_GOAL - xp) / daysLeft) : 0;
  const pm = mo === 0 ? `${y - 1}-12` : `${y}-${String(mo).padStart(2, "0")}`; const nm = mo === 11 ? `${y + 1}-01` : `${y}-${String(mo + 2).padStart(2, "0")}`;
  return (<div className="max-w-xl mx-auto space-y-5">
    <div className="relative flex items-center justify-center h-10"><Link href="/profile/badges" aria-label="Back" className="absolute left-0 h-10 w-10 grid place-items-center text-muted"><span aria-hidden className="set-chev" style={{ rotate: "135deg", marginLeft: 3 }} /></Link><h1 className="text-lg">{MONTHS[mo]} {y}</h1></div>
    <section className="rounded-3xl border-2 p-6 text-center space-y-4" style={{ background: earned ? `linear-gradient(180deg, ${lo}, #fff)` : "var(--color-snow)", borderColor: earned ? hi : "var(--color-line)" }}>
      <div className="flex justify-center"><MonthBadge month={mo} year={y} xp={xp} size={190} label={false} future={future} /></div>
      <div><div className="text-2xl font-black">{earned ? `${MONTHS[mo]} badge earned` : future ? `${MONTHS[mo]} has not started` : `${MONTHS[mo]} badge`}</div>
        <div className="text-sm font-semibold text-muted mt-1">{earned ? `You reached ${MONTH_GOAL.toLocaleString("en-GB")} XP in ${MONTHS[mo]} ${y}.` : `Earn ${MONTH_GOAL.toLocaleString("en-GB")} XP in ${MONTHS[mo]} to win it.`}</div></div>
      {!future && (<div className="space-y-1.5"><div className="h-4 rounded-full bg-white border-2 border-line overflow-hidden"><div className="h-full rounded-full" style={{ width: `${pct}%`, background: hi }} /></div>
        <div className="flex justify-between text-xs font-black text-muted"><span>{xp.toLocaleString("en-GB")} XP</span><span>{MONTH_GOAL.toLocaleString("en-GB")} XP</span></div></div>)}
      {perDay > 0 && <div className="text-sm font-bold">{(MONTH_GOAL - xp).toLocaleString("en-GB")} XP to go, about {perDay.toLocaleString("en-GB")} XP a day for the {daysLeft} {daysLeft === 1 ? "day" : "days"} left.</div>}
    </section>
    <section className="flex items-center gap-3 rounded-2xl border-2 border-line p-4"><Mascot name={MONTH_CHAR[mo]} size={64} label="" still /><div className="text-sm font-semibold text-muted">Each month has its own colour and its own character. {MONTHS[mo]} is {earned ? "complete" : "waiting for you"}.</div></section>
    <div className="flex justify-between text-sm font-black"><Link href={`/profile/badges/${pm}`} className="text-muted">Previous month</Link><Link href={`/profile/badges/${nm}`} className="text-muted">Next month</Link></div>
  </div>);
}
