import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ReferralShare, ReferralCode } from "@/components/Referral";

export const metadata = { title: "Invite friends" };
export const dynamic = "force-dynamic";

type Mine = { code: string; joined: { name: string; paid: boolean }[]; waiting: number; off: number; free_until: string | null; used_code: string | null; can_use_code: boolean };

export default async function Referrals() {
  const { sb } = await requireUser();
  const { data } = await sb.rpc("my_referrals");
  const me = data as Mine | null;
  if (!me) return <p className="pt-10 text-center font-bold text-muted">This could not be loaded. Try again.</p>;
  const paid = me.joined.filter((j) => j.paid).length;
  return (<div className="max-w-xl mx-auto space-y-4">
    <header className="set-top"><h1>Invite friends</h1><Link href="/settings" className="set-done">DONE</Link></header>
    <p data-noplay className="font-semibold text-muted">Get 20% off your next month for each friend who pays. 5 friends make a free month. Your friend gets 20% off the first payment.</p>
    <ReferralShare code={me.code} />
    <div data-noplay className="grid grid-cols-2 gap-3">
      <div className="set-card text-center"><div className="text-3xl font-black tabular-nums">{paid}</div><div className="text-xs font-black text-muted">friends paid</div></div>
      <div className="set-card text-center"><div className="text-3xl font-black tabular-nums">₦{me.off.toLocaleString("en-NG")}</div><div className="text-xs font-black text-muted">off your next payment</div></div>
    </div>
    {me.used_code ? <p className="set-card font-black">You joined with {me.used_code}&apos;s code.</p> : me.can_use_code && <ReferralCode />}
    <section className="set-card space-y-2" aria-label="Friends who joined">
      <h2 className="font-black">Friends who joined</h2>
      {me.joined.length ? <ul className="divide-y divide-line">{me.joined.map((j, i) => (
        <li key={i} className="flex items-center justify-between gap-3 py-2"><span className="font-bold truncate">{j.name}</span>
          <span data-noplay className={`rounded-full px-3 py-1 text-xs font-black ${j.paid ? "bg-gold-soft text-gold-deep" : "text-muted"}`}>{j.paid ? "Paid" : "Joined"}</span></li>))}</ul>
        : <p className="text-sm font-semibold text-muted">Nobody yet.</p>}
    </section>
  </div>);
}
