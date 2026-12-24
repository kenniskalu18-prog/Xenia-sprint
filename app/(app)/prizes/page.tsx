import Link from "next/link";
import { Medal } from "@/components/LeagueBoard";
import { Gem, Gold } from "@/components/Currency";

export const metadata = { title: "Monthly prizes" };
const PRIZES = [["₦10,000", "30 days free", 35, 15], ["₦7,000", "A month for ₦500", 20, 7], ["₦5,000", "A month for ₦800", 15, 3]] as const;

export default function Page() {
  return (<div className="mx-auto max-w-xl space-y-4">
    <h1 className="text-3xl font-black">Monthly prizes</h1>
    <ul className="rounded-2xl border-2 border-b-4 border-line px-3 py-1">{PRIZES.map(([cash, t, c, g], i) => (
      <li key={t} className="flex items-center gap-3 py-2"><Medal rank={i + 1} /><span className="min-w-0 flex-1"><span className="block text-lg font-black">{cash} cash</span><span className="block text-xs font-bold text-muted">+ {t.includes("₦") ? <><span data-noplay>{t}</span><span data-playonly>A discounted month</span></> : t}</span></span><span className="inline-flex items-center gap-1 text-sm font-black"><Gold size={18} />{c}</span><span className="inline-flex w-12 items-center justify-end gap-1 text-sm font-black"><Gem size={18} />{g}</span></li>))}</ul>
    <p className="text-sm font-semibold text-muted">The top 3 are ranked on the XP earned in that month, lifted by accuracy and speed. Prize counting starts in January 2027. Cash is sent by bank transfer after the month ends; we ask winners for their account details.</p>
    <p data-noplay className="text-sm font-semibold text-muted">On a 3, 6 or 12 month plan? 30 free days are added after your plan ends. A ₦500 or ₦800 month replaces one month of your next plan, so you pay that much less.</p>
    <div className="rounded-2xl border-2 border-line px-3 py-2"><div className="font-black">To win a prize</div>
      <ul className="list-disc pl-5 text-sm font-semibold text-muted"><li>Your account is at least 2 weeks old.</li><li>You are on a paid plan when the month ends.</li><li>You stay on the General leaderboard all month. You may hide on at most 3 days of the month; hide on a fourth day and you cannot win that month.</li></ul></div>
    <Link href="/help#ranking" className="btn w-full">HOW RANKING WORKS</Link>
    <Link href="/winners" className="btn w-full">SEE LAST WINNERS</Link>
    <Link href="/compete" className="btn btn-theme w-full">BACK TO THE LEADERBOARD</Link>
  </div>);
}
