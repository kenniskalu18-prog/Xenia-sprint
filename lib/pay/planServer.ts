import { levromartOn, levromartVerify } from "@/lib/pay/levromart";
import { payDb, paySecret } from "@/lib/pay/server";

/** Every payment goes through Levromart, so plans are on once its shared secret is set. */
export const plansOn = () => levromartOn() && !!process.env.CRON_SECRET;

/** Asks Levromart whether a plan payment went through, then credits it once. Nothing from the browser is trusted. */
export async function settlePlan(reference: string): Promise<string> {
  if (!plansOn()) return "off";
  const v = await levromartVerify(reference);
  if (!v.ok) return "retry";
  const { data, error } = await payDb().rpc("sub_credit", { p_secret: paySecret(), p_ref: reference, p_status: v.status, p_amount_kobo: v.amount ?? null, p_currency: v.currency, p_auth: {} });
  return error ? "retry" : String(data);
}

/** Asks Levromart again about payments that never got confirmed, for one person or (daily) for everyone. */
export async function settleOpen(userId: string | null) {
  if (!plansOn()) return;
  const { data } = await payDb().rpc("sub_open", { p_secret: paySecret(), p_user: userId });
  for (const ref of (Array.isArray(data) ? data : []) as string[]) await settlePlan(ref);
}
