import { requireUser } from "@/lib/session";
import { PLANS } from "@/lib/pay/plans";
import { addExpense, removeExpense } from "./actions";

export const metadata = { title: "Wallet" };
export const dynamic = "force-dynamic";

type Row = { payments: number; revenue: number; customers: number };
type F = {
  started: string | null;
  revenue: { today: number; week: number; month: number; all: number }; expenses: { month: number; all: number };
  by_plan: Record<string, Row>; active_by_plan: Record<string, number>; customers: Record<string, number>;
  daily: { day: string; in: number; out: number }[];
  recent: { name: string | null; email: string; plan: string; naira: number; status: string; at: string }[];
  spending: { id: string; day: string; label: string; naira: number }[];
};
const n = (v: number) => `N${Number(v).toLocaleString("en-GB")}`;
const d = (s: string) => new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
const Stat = ({ k, v }: { k: string; v: string | number }) => (<div className="rounded-2xl border-2 border-line p-3"><div className="text-xs font-black uppercase tracking-widest text-muted">{k}</div><div className="text-2xl font-black tabular-nums">{v}</div></div>);

export default async function Wallet() {
  const { sb, roles } = await requireUser();
  if (!roles.includes("super_admin")) return <div className="card">Only the super admin can see the money pages.</div>;
  const { data, error } = await sb.rpc("admin_finance");
  if (error || !data) return <div className="card">The figures could not be loaded. Try again.</div>;
  const f = data as F; const c = f.customers;
  const rows = [...PLANS.map((p) => ({ id: p.id as string, name: `${p.name} (${p.months} ${p.months === 1 ? "month" : "months"})` })), { id: "gems", name: "Diamond packs (shop)" }];
  const max = Math.max(1, ...f.daily.map((x) => x.in));
  return (<>
    <h1 className="text-2xl font-black">Wallet</h1>
    <p className="text-sm font-semibold text-muted">{f.started ? `The free month was switched on on ${d(f.started)}.` : "The free month has not been started. Nobody is locked."} Amounts are before Paystack fees.</p>
    <a href="/winners?sample=1" className="block text-sm font-black text-info">Preview the monthly winners page</a>
    <section className="card space-y-3"><h2 className="font-black">Money in</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2"><Stat k="Today" v={n(f.revenue.today)} /><Stat k="7 days" v={n(f.revenue.week)} /><Stat k="30 days" v={n(f.revenue.month)} /><Stat k="All time" v={n(f.revenue.all)} /></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2"><Stat k="Spent, 30 days" v={n(f.expenses.month)} /><Stat k="Spent, all" v={n(f.expenses.all)} /><Stat k="Left, 30 days" v={n(f.revenue.month - f.expenses.month)} /><Stat k="Left, all time" v={n(f.revenue.all - f.expenses.all)} /></div></section>
    <section className="card space-y-3"><h2 className="font-black">Customers</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2"><Stat k="Accounts" v={c.total} /><Stat k="Paying now" v={c.paying} /><Stat k="Ever paid" v={c.ever_paid} /><Stat k="Auto renew" v={c.auto} />
        <Stat k="Free month" v={c.trial} /><Stat k="Not started" v={c.free} /><Stat k="Locked" v={c.locked} /><Stat k="Classmates joined" v={`${c.class_joined}/${c.class_list}`} /></div></section>
    <section className="card space-y-2"><h2 className="font-black">By plan</h2>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted"><th className="py-1">Plan</th><th>Active now</th><th>Payments</th><th>Customers</th><th className="text-right">Revenue</th></tr></thead>
        <tbody>{rows.map((r) => (<tr key={r.id} className="border-t-2 border-line"><td className="py-2 font-black">{r.name}</td><td>{r.id === "gems" ? "" : f.active_by_plan[r.id] ?? 0}</td><td>{f.by_plan[r.id]?.payments ?? 0}</td><td>{f.by_plan[r.id]?.customers ?? 0}</td><td className="text-right font-black tabular-nums">{n(f.by_plan[r.id]?.revenue ?? 0)}</td></tr>))}</tbody></table></div></section>
    <section className="card space-y-2"><h2 className="font-black">Day by day, last 30 days</h2>
      <ul className="space-y-1">{f.daily.map((x) => (<li key={x.day} className="grid grid-cols-[4rem_1fr_6rem] items-center gap-2 text-sm"><span className="font-bold text-muted">{d(x.day)}</span><span className="h-2 rounded-full bg-line overflow-hidden"><span className="block h-full bg-ok" style={{ width: `${(x.in / max) * 100}%` }} /></span><span className="text-right font-black tabular-nums">{n(x.in)}{x.out > 0 && <span className="block text-xs text-bad">-{n(x.out)}</span>}</span></li>))}</ul></section>
    <section className="card space-y-2"><h2 className="font-black">Payments</h2>
      <ul className="divide-y divide-line text-sm">{f.recent.map((r, i) => (<li key={i} className="py-2 flex items-center justify-between gap-3"><span className="min-w-0"><span className="block font-black truncate">{r.name ?? r.email}</span><span className="block text-xs text-muted truncate">{r.email} · {r.plan} · {d(r.at)} · {r.status === "completed" ? "paid" : r.status}</span></span><span className="font-black tabular-nums">{n(r.naira)}</span></li>))}
        {!f.recent.length && <li className="py-2 text-muted">No plan payments yet.</li>}</ul></section>
    <section className="card space-y-3"><h2 className="font-black">Expenses</h2>
      <form action={addExpense} className="grid sm:grid-cols-4 gap-2 items-end">
        <div><label className="label" htmlFor="label">What for</label><input id="label" name="label" required maxLength={120} className="input" /></div>
        <div><label className="label" htmlFor="amount">Amount (naira)</label><input id="amount" name="amount" type="number" min={1} required className="input" /></div>
        <div><label className="label" htmlFor="day">Date</label><input id="day" name="day" type="date" className="input" /></div>
        <button className="btn btn-theme">Add</button></form>
      <ul className="divide-y divide-line text-sm">{f.spending.map((e) => (<li key={e.id} className="py-2 flex items-center justify-between gap-3"><span className="min-w-0"><span className="block font-black truncate">{e.label}</span><span className="block text-xs text-muted">{d(e.day)}</span></span><span className="flex items-center gap-3"><span className="font-black tabular-nums">{n(e.naira)}</span><form action={removeExpense}><input type="hidden" name="id" value={e.id} /><button className="text-xs font-black text-bad">Remove</button></form></span></li>))}
        {!f.spending.length && <li className="py-2 text-muted">No expenses added yet.</li>}</ul></section>
  </>);
}
