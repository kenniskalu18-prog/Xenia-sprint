import Link from "next/link";
import { Medal } from "@/components/LeagueBoard";
import { Gem, Gold } from "@/components/Currency";
import { Tiles, Steps, ScoreBar } from "@/components/Infographic";

export const metadata = { title: "Monthly prizes" };
// Shown in podium order: second, first, third.
const PODIUM = [
  { rank: 2, cash: "₦7,000", extra: "A month for ₦500", gold: 20, gems: 7, height: 96, tint: "#9aa6b5" },
  { rank: 1, cash: "₦10,000", extra: "30 days free", gold: 35, gems: 15, height: 132, tint: "#f5b800" },
  { rank: 3, cash: "₦5,000", extra: "A month for ₦800", gold: 15, gems: 3, height: 72, tint: "#d07c34" },
];

export default function Page() {
  return (<div className="mx-auto max-w-xl space-y-5">
    <header className="text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/email/point.png" alt="" className="mx-auto h-24 w-auto object-contain" />
      <h1 className="text-3xl font-black">Monthly prizes</h1>
      <p className="text-sm font-bold text-muted">Only the top 3 win. Starts January 2027.</p>
    </header>
    <ol className="grid grid-cols-3 items-end gap-2" aria-label="Prizes">{PODIUM.map((p) => (
      <li key={p.rank} className="grid justify-items-center gap-1 text-center">
        <Medal rank={p.rank} />
        <span className="text-xl font-black leading-none">{p.cash}</span>
        <span className="flex gap-2 text-xs font-black"><span className="inline-flex items-center gap-0.5"><Gold size={14} />{p.gold}</span><span className="inline-flex items-center gap-0.5"><Gem size={14} />{p.gems}</span></span>
        <span className="grid w-full place-items-center rounded-t-2xl px-1 text-[11px] font-black leading-tight" style={{ height: p.height, background: `color-mix(in srgb, ${p.tint} 28%, transparent)`, borderTop: `5px solid ${p.tint}` }}>
          {p.rank === 1 ? p.extra : <><span data-noplay>{p.extra}</span><span data-playonly>A discounted month</span></>}
        </span>
      </li>))}</ol>
    <section className="space-y-2"><h2 className="text-lg font-black">How you get paid</h2>
      <Steps items={[{ icon: "bolt", text: "Earn XP all month" }, { icon: "trophy", text: "Finish top 3" }, { icon: "bank", text: "Cash to your bank" }]} /></section>
    <section className="space-y-2"><h2 className="text-lg font-black">To qualify</h2>
      <Tiles cols={2} items={[{ icon: "bolt", tone: "gold", big: "No broken streak", small: "study every day of the month" }, { icon: "calendar", tone: "blue", big: "2 weeks", small: "account age or more" }, { icon: "plan", tone: "green", big: "Paid plan", small: "when the month ends" }, { icon: "eye", tone: "purple", big: "Stay visible", small: "hide on 3 days at most" }]} /></section>
    <section className="space-y-2"><h2 className="text-lg font-black">Your score</h2><ScoreBar /></section>
    <details data-noplay className="rounded-2xl border-2 border-line px-3 py-2"><summary className="cursor-pointer text-sm font-black">On a 3, 6 or 12 month plan?</summary>
      <p className="pt-1 text-sm font-semibold text-muted">30 free days are added after your plan ends. A ₦500 or ₦800 month replaces one month of your next plan.</p></details>
    <div className="grid grid-cols-2 gap-2"><Link href="/help#ranking" className="btn w-full !text-xs">HOW RANKING WORKS</Link><Link href="/winners" className="btn w-full !text-xs">LAST WINNERS</Link></div>
    <Link href="/compete" className="btn btn-theme w-full">BACK TO THE LEADERBOARD</Link>
  </div>);
}
