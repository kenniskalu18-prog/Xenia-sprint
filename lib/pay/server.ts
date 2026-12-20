import { createClient } from "@supabase/supabase-js";
/** Anonymous Supabase client; the payment RPCs are guarded by the shared server secret, which only server code holds. */
export const payDb = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
export const paySecret = () => process.env.CRON_SECRET ?? "";
export const payReady = () => !!process.env.CRON_SECRET && (!!process.env.XS_PAY_SHARED_SECRET || !!process.env.PAYSTACK_SECRET_KEY);

/** Verifies with Paystack, then credits once. Returns the DB verdict. */
export async function settle(reference: string, secret: string, verify: (r: string, s: string) => Promise<import("./verify").PsVerify>) {
  const db = payDb(); const cs = paySecret();
  const v = await verify(reference, secret);
  if (!v.ok) { await db.rpc("pay_log", { p_secret: cs, p_ref: reference, p_event: "verify", p_ok: false, p_note: "verify call failed" }); return { verdict: "retry" as const }; }
  const { data, error } = await db.rpc("purchase_credit", { p_secret: cs, p_ref: reference, p_paystack_status: v.status, p_amount_kobo: v.amount, p_currency: v.currency, p_paystack_id: v.id });
  if (error) return { verdict: "retry" as const };
  return { verdict: String(data) };
}
