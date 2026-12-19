import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
type P = { reference: string; name: string | null; email: string; pack: string; gems: number; amount_kobo: number; status: string; created_at: string; paid_at: string | null };
type E = { at: string; reference: string; event: string; ok: boolean; note: string | null };
export default async function Purchases() {
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("admin_purchases");
  if (error) redirect("/admin");
  const d = data as { purchases: P[]; events: E[] };
  const paid = d.purchases.filter((p) => p.status === "completed");
  const total = paid.reduce((n, p) => n + p.amount_kobo, 0) / 100;
  return (<div className="max-w-3xl mx-auto space-y-5">
    <h1 className="text-3xl">Purchases</h1>
    <p className="font-semibold text-muted">{paid.length} paid, ₦{total.toLocaleString("en-US")} received (last 200 purchases).</p>
    <ul className="space-y-2">{d.purchases.map((p) => (<li key={p.reference} className="rounded-2xl border-2 border-line p-3 text-sm">
      <div className="flex justify-between gap-3 font-black"><span>{p.name ?? p.email}</span><span>₦{(p.amount_kobo / 100).toLocaleString("en-US")} · {p.status}</span></div>
      <div className="font-semibold text-muted">{p.gems.toLocaleString("en-US")} diamonds · {new Date(p.created_at).toLocaleString("en-GB")} · {p.email}</div>
      <div className="break-all text-xs text-muted">{p.reference}</div></li>))}
      {d.purchases.length === 0 && <li className="text-muted font-semibold">No purchases yet.</li>}</ul>
    <h2 className="text-xl">Payment log</h2>
    <ul className="space-y-1 text-xs font-semibold text-muted">{d.events.map((e, i) => (<li key={i}>{new Date(e.at).toLocaleString("en-GB")} · {e.event} · {e.ok ? "ok" : "problem"} · {e.note ?? ""} · {e.reference.slice(0, 14)}</li>))}</ul>
  </div>);
}
