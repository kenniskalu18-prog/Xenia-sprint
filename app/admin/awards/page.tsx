import { requireUser } from "@/lib/session";
import { AForm, F } from "@/components/AdminForm";
import { saveAward } from "../actions";
import { Notice } from "@/components/ui";
import { PRIZE_CAP_NGN } from "@/lib/brand";

export const metadata = { title: "Awards" };
export default async function Awards() {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const [{ data: awards }, { data: cohorts }, { data: people }] = await Promise.all([
    sb.from("monthly_awards").select("*").order("month", { ascending: false }), sb.from("cohorts").select("id,name"), sb.from("profiles").select("id,display_name").order("display_name")]);
  const name = (id: string | null) => people?.find((p) => p.id === id)?.display_name ?? "–";
  return (<>
    <h1 className="text-2xl font-black">Scholar of the Month records</h1>
    <Notice>One monthly cash-or-data prize, hard-capped at ₦{PRIZE_CAP_NGN.toLocaleString()} (enforced in the database). Payout is manual and admin-confirmed; nothing here moves money. Use &ldquo;recognition only&rdquo; if no budget is available. Winner scoring/shortlist automation is planned for Phase 2: record the decision and reason here for now.</Notice>
    <section className="card"><AForm action={saveAward} submit="Save award record">
      <div className="grid sm:grid-cols-3 gap-3"><F label="Month" name="month" type="month" required />
        <div><label className="label" htmlFor="cohort_id">Cohort</label><select id="cohort_id" name="cohort_id" className="input">{cohorts?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className="label" htmlFor="winner_id">Winner</label><select id="winner_id" name="winner_id" className="input"><option value="">Not chosen</option>{people?.map((p) => <option key={p.id} value={p.id}>{p.display_name}</option>)}</select></div></div>
      <div className="grid sm:grid-cols-4 gap-3">
        <div><label className="label" htmlFor="prize_type">Prize</label><select id="prize_type" name="prize_type" className="input"><option value="recognition_only">Recognition only</option><option value="cash">Cash (winner&apos;s choice)</option><option value="data">Data (winner&apos;s choice)</option></select></div>
        <F label={`Value ₦ (max ${PRIZE_CAP_NGN})`} name="value" type="number" min={0} max={PRIZE_CAP_NGN} defaultValue={0} />
        <div><label className="label" htmlFor="approval_status">Approval</label><select id="approval_status" name="approval_status" className="input"><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div>
        <div><label className="label" htmlFor="fulfilment_status">Fulfilment</label><select id="fulfilment_status" name="fulfilment_status" className="input"><option value="not_started">Not started</option><option value="pending">Pending</option><option value="fulfilled">Fulfilled</option><option value="cancelled">Cancelled</option></select></div></div>
      <F label="Reason for any manual adjustment" name="adjustment_reason" /></AForm></section>
    <div className="card divide-y divide-line text-sm">{awards?.map((a) => (
      <div key={a.id} className="py-2 flex flex-wrap justify-between gap-2"><span><b>{a.month.slice(0, 7)}</b> · {name(a.winner_id)}</span><span>{a.prize_type.replace("_", " ")} · ₦{a.approved_value_ngn} · {a.approval_status} · {a.fulfilment_status.replace("_", " ")}</span></div>))}
      {!awards?.length && <p className="text-muted py-2">No award records yet.</p>}</div></>);
}
