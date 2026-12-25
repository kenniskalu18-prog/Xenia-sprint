import { payDb, paySecret } from "@/lib/pay/server";
import { paidAmount } from "@/lib/pay/verify";

/** Plans need our own Paystack key, because only that can charge a saved card again. Nothing is ever locked without it. */
// The Paystack account is shared with another app, so without the subaccount code the money would go to the wrong place.
export const plansOn = () => !!process.env.PAYSTACK_SECRET_KEY && !!process.env.PAYSTACK_SUBACCOUNT && !!process.env.CRON_SECRET;

/** Asks Paystack what happened to a plan payment, then records it once. */
export async function settlePlan(reference: string): Promise<string> {
  const key = process.env.PAYSTACK_SECRET_KEY; if (!key) return "off";
  const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" }).catch(() => null);
  if (!r || !r.ok) return "retry";
  const j = (await r.json().catch(() => null)) as { status?: boolean; data?: { status?: string; amount?: number; requested_amount?: number; currency?: string; authorization?: Record<string, unknown> } } | null;
  if (!j?.status || !j.data) return "retry";
  const { data, error } = await payDb().rpc("sub_credit", { p_secret: paySecret(), p_ref: reference, p_status: j.data.status, p_amount_kobo: paidAmount(j.data), p_currency: j.data.currency, p_auth: j.data.authorization ?? {} });
  return error ? "retry" : String(data);
}

/** Collects the renewals that are due from saved cards. */
export async function renewDue(): Promise<{ due: number; renewed: number }> {
  if (!plansOn()) return { due: 0, renewed: 0 };
  const { data } = await payDb().rpc("sub_due", { p_secret: paySecret() });
  const list = (Array.isArray(data) ? data : []) as { reference: string; email: string; amount: number; auth_code: string }[];
  let renewed = 0;
  for (const d of list) {
    const r = await fetch("https://api.paystack.co/transaction/charge_authorization", {
      method: "POST", headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ email: d.email, amount: d.amount, currency: "NGN", authorization_code: d.auth_code, reference: d.reference, ...(process.env.PAYSTACK_SUBACCOUNT ? { subaccount: process.env.PAYSTACK_SUBACCOUNT } : {}) }),
    }).catch(() => null);
    const j = r ? ((await r.json().catch(() => null)) as { data?: { status?: string } } | null) : null;
    const out = await settlePlan(d.reference);   // also covers a charge that went through on an earlier run
    if (out === "credited") renewed++;
    else if (out !== "already" && j?.data?.status === "failed") await payDb().rpc("sub_renew_failed", { p_secret: paySecret(), p_reference: d.reference });
  }
  return { due: list.length, renewed };
}

/** Asks Paystack again about payments that never got confirmed, for one person or (daily) for everyone. */
export async function settleOpen(userId: string | null): Promise<number> {
  if (!plansOn()) return 0;
  let done = 0;
  const { data } = await payDb().rpc("sub_open", { p_secret: paySecret(), p_user: userId });
  for (const ref of (Array.isArray(data) ? data : []) as string[]) if ((await settlePlan(ref)) === "credited") done++;
  return done;
}
