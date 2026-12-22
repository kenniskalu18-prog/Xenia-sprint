import { createHmac, timingSafeEqual } from "node:crypto";

/** Paystack signs the RAW request body with HMAC SHA512 using the secret key. */
export function signatureOk(raw: string, header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const want = createHmac("sha512", secret).update(raw).digest("hex");
  const a = Buffer.from(want, "utf8"); const b = Buffer.from(header.trim().toLowerCase(), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** What we asked for. When the Paystack account passes its fee on to the buyer, `amount` includes the fee and `requested_amount` is our price. */
export const paidAmount = (d: { amount?: number; requested_amount?: number }) =>
  typeof d.requested_amount === "number" && typeof d.amount === "number" && d.amount >= d.requested_amount ? d.requested_amount : d.amount;

export type PsVerify = { ok: boolean; status?: string; amount?: number; currency?: string; id?: string };
/** Asks Paystack directly whether a reference was paid. Never trusts the webhook body for the amount. */
export async function paystackVerify(reference: string, secret: string): Promise<PsVerify> {
  const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${secret}` }, cache: "no-store" });
  if (!r.ok) return { ok: false };
  const j = (await r.json()) as { status?: boolean; data?: { status?: string; amount?: number; requested_amount?: number; currency?: string; id?: number | string } };
  if (!j.status || !j.data) return { ok: false };
  return { ok: true, status: j.data.status, amount: paidAmount(j.data), currency: j.data.currency, id: j.data.id != null ? String(j.data.id) : undefined };
}
