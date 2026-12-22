import Link from "next/link";
import { PLANS } from "@/lib/pay/plans";
import { addExpense, removeExpense } from "../actions";
import { d, finance, n } from "../finance";

export const metadata = { title: "Transaction history" };
export const dynamic = "force-dynamic";

const Fold = ({ title, children }: { title: string; children: React.ReactNode }) => (<details className="rounded-2xl border-2 border-line">
  <summary className="cursor-pointer px-4 py-3 font-black">{title}</summary><div className="border-t-2 border-line px-4 py-3">{children}</div></details>);
const Line = ({ k, v }: { k: React.ReactNode; v: React.ReactNode }) => (<li className="flex items-center justify-between gap-3 py-2 text-sm"><span className="min-w-0">{k}</span><span className="shrink-0 font-black tabular-nums">{v}</span></li>);

export default async function History() {
  const f = await finance();
  if (f === "denied") return <div className="card">Only the super admin can see the finance pages.</div>;
  if (!f) return <div className="card">The figures could not be loaded. Try again.</div>;
  const c = f.customers;
  const paid = f.recent.filter((r) => r.status === "completed"); const rest = f.recent.filter((r) => r.status !== "completed");
  const Payments = ({ list }: { list: typeof paid }) => (<ul className="divide-y divide-line">{list.map((r, i) => (<Line key={i} v={n(r.naira)} k={<><span className="block truncate font-black">{r.name ?? r.email}</span><span className="block truncate text-xs text-muted"><span className="capitalize">{r.plan}</span> · {d(r.at)}{r.status !== "completed" ? ` · ${r.status}` : ""}</span></>} />))}</ul>);
  const days = f.daily.filter((x) => x.in > 0 || x.out > 0);
  return (<div className="mx-auto max-w-xl space-y-3">
    <Link href="/admin/wallet" className="text-sm font-black text-info">Back to wallet</Link>
    <h1 className="text-2xl font-black">Transaction history</h1>
    {paid.length ? <Payments list={paid} /> : <p className="font-semibold text-muted">No payments yet.</p>}
    {rest.length > 0 && <Fold title={`Not completed (${rest.length})`}><Payments list={rest} /></Fold>}
    <Fold title="By day"><ul className="divide-y divide-line">{days.map((x) => <Line key={x.day} k={<span className="font-bold">{d(x.day)}</span>} v={<>{n(x.in)}{x.out > 0 && <span className="text-bad"> · -{n(x.out)}</span>}</>} />)}{!days.length && <li className="text-sm text-muted">Nothing in the last 30 days.</li>}</ul></Fold>
    <Fold title="By plan"><ul className="divide-y divide-line">{[...PLANS.map((p) => ({ id: p.id as string, name: p.name })), { id: "gems", name: "Diamonds" }].map((p) => <Line key={p.id} v={n(f.by_plan[p.id]?.revenue ?? 0)} k={<><span className="block font-black">{p.name}</span><span className="block text-xs text-muted">{f.by_plan[p.id]?.payments ?? 0} payments{p.id === "gems" ? "" : ` · ${f.active_by_plan[p.id] ?? 0} active`}</span></>} />)}</ul></Fold>
    <Fold title="Customers"><ul className="divide-y divide-line">{([["Accounts", c.total], ["Paying now", c.paying], ["Ever paid", c.ever_paid], ["Auto renew", c.auto], ["Free trial", c.trial], ["Free, not started", c.free], ["Locked", c.locked], ["Classmates joined", `${c.class_joined} of ${c.class_list}`]] as const).map(([k, v]) => <Line key={k} k={k} v={v} />)}</ul></Fold>
    <Fold title={`Expenses (${n(f.expenses.all)})`}>
      <form action={addExpense} className="space-y-2">
        <label className="block"><span className="label">What for</span><input name="label" required maxLength={120} className="input" /></label>
        <div className="grid grid-cols-2 gap-2"><label className="block"><span className="label">Amount (naira)</span><input name="amount" type="number" min={1} required className="input" /></label><label className="block"><span className="label">Date</span><input name="day" type="date" className="input" /></label></div>
        <button className="btn btn-theme w-full">Add expense</button></form>
      <ul className="mt-2 divide-y divide-line">{f.spending.map((e) => <Line key={e.id} k={<><span className="block truncate font-black">{e.label}</span><span className="block text-xs text-muted">{d(e.day)}</span></>} v={<span className="flex items-center gap-3">{n(e.naira)}<form action={removeExpense}><input type="hidden" name="id" value={e.id} /><button className="text-xs font-black text-bad">Remove</button></form></span>} />)}</ul></Fold>
    <a href="/winners?sample=1" className="block text-center text-sm font-black text-info">Preview the monthly winners page</a>
  </div>);
}
