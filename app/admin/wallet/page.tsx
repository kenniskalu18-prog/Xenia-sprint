import Link from "next/link";
import { finance, n } from "./finance";

export const metadata = { title: "Wallet" };
export const dynamic = "force-dynamic";

export default async function Wallet() {
  const f = await finance();
  if (f === "denied") return <div className="card">Only the super admin can see the finance pages.</div>;
  if (!f) return <div className="card">The figures could not be loaded. Try again.</div>;
  return (<div className="mx-auto max-w-xl space-y-3">
    <section className="rounded-3xl border-2 border-b-4 border-gold bg-gold-soft p-5" aria-label="Wallet">
      <div className="text-xs font-black uppercase tracking-widest text-muted">Wallet</div>
      <div className="text-4xl font-black tabular-nums">{n(f.revenue.all - f.expenses.all)}</div>
      <div className="mt-1 text-sm font-bold text-muted">{n(f.revenue.all)} received · {n(f.expenses.all)} spent</div>
      <div className="mt-3 flex justify-between border-t-2 border-line pt-3 text-sm font-black"><span>Today {n(f.revenue.today)}</span><span>30 days {n(f.revenue.month)}</span></div>
    </section>
    <Link href="/admin/wallet/history" className="btn btn-theme w-full">TRANSACTION HISTORY</Link>
    <p className="text-center text-sm font-bold text-muted">{f.customers.total} accounts · {f.customers.paying} paying</p>
    <p className="text-center text-xs font-semibold text-muted">{f.started ? "Trials and plans are on." : "Everything is free until you launch."} Amounts are before Paystack fees.</p>
  </div>);
}
