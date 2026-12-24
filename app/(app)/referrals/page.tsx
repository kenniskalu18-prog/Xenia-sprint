import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ReferralShare, ReferralCode } from "@/components/Referral";

export const metadata = { title: "Invite friends" };
export const dynamic = "force-dynamic";

type Mine = { code: string; month_price: number; joined: { name: string; paid: boolean }[]; waiting: number; off: number; free_until: string | null; used_code: string | null; can_use_code: boolean };
const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export default async function Referrals() {
  const { sb, profile } = await requireUser();
  const { data } = await sb.rpc("my_referrals");
  const me = data as Mine | null;
  if (!me) return <p className="pt-10 text-center font-bold text-muted">This could not be loaded. Try again.</p>;
  const paid = me.joined.filter((j) => j.paid).length;
  const have = Math.min(me.waiting, 4), more = 5 - have;
  const rows: [string, string][] = [
    ["Friends who have paid", String(paid)],
    ["20% discounts waiting", String(me.waiting)],
    ["Off your next payment", naira(me.off)],
    ["Left to pay for next month", naira(Math.max(0, me.month_price - me.off))],
  ];
  return (<div className="max-w-xl mx-auto space-y-4">
    <header className="set-top"><h1>Invite friends</h1><Link href="/settings" className="set-done">DONE</Link></header>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/og/invite?by=${encodeURIComponent(profile.display_name ?? "")}&av=${encodeURIComponent(profile.avatar ?? "")}&c=${encodeURIComponent(me.code)}`} alt="Your invite card" width={1200} height={630} className="h-auto w-full rounded-3xl border-2 border-line bg-white" />
    <ReferralShare code={me.code} />
    <section data-noplay className="set-card space-y-3" aria-label="Your next free month">
      <div className="flex items-baseline justify-between gap-3"><h2 className="font-black">Next free month</h2><span className="text-sm font-black tabular-nums">{have} of 5</span></div>
      <div className="flex gap-1.5" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-3 flex-1 rounded-full ${i < have ? "bg-gold" : "bg-line"}`} />)}</div>
      <p className="text-sm font-bold text-muted">{more} more paying {more === 1 ? "friend" : "friends"} and a month is free.</p>
      <ul className="divide-y divide-line">{rows.map(([k, v]) => <li key={k} className="flex items-center justify-between gap-3 py-2"><span className="text-sm font-bold">{k}</span><span className="font-black tabular-nums">{v}</span></li>)}</ul>
    </section>
    <section data-noplay className="set-card space-y-2" aria-label="How far it goes">
      <h2 className="font-black">It keeps adding up</h2>
      <div className="grid grid-cols-4 gap-2 text-center">{[[5, "1 month"], [15, "3 months"], [30, "6 months"], [60, "1 year"]].map(([n, m]) => (
        <div key={m} className={`rounded-2xl border-2 p-2 ${paid >= (n as number) ? "border-gold bg-gold-soft" : "border-line"}`}><div className="text-xl font-black tabular-nums">{n}</div><div className="text-[11px] font-black text-muted">{m} free</div></div>))}</div>
    </section>
    {me.used_code ? <p className="set-card font-black">You joined with {me.used_code}&apos;s code.</p> : me.can_use_code && <ReferralCode />}
    <section className="set-card space-y-2" aria-label="Friends who joined">
      <h2 className="font-black">Friends who joined</h2>
      {me.joined.length ? <ul className="divide-y divide-line">{me.joined.map((j, i) => (
        <li key={i} className="flex items-center justify-between gap-3 py-2"><span className="font-bold truncate">{j.name}</span>
          <span data-noplay className={`rounded-full px-3 py-1 text-xs font-black ${j.paid ? "bg-gold-soft text-gold-deep" : "text-muted"}`}>{j.paid ? "Paid" : "Not paid yet"}</span></li>))}</ul>
        : <p className="text-sm font-semibold text-muted">Nobody yet.</p>}
    </section>
  </div>);
}
