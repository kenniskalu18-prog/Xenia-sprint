import { createHmac } from "node:crypto";
import type { PsVerify } from "./verify";

/** Levromart hosts the payment page and talks to Paystack. Everything here runs on the server only. */
export const LEVROMART_BASE = process.env.LEVROMART_BASE_URL || "https://levromart.com";
export const levromartOn = () => !!process.env.XS_PAY_SHARED_SECRET;   // every payment goes through Levromart

/** HMAC-SHA256, lowercase hex. */
export const hmacHex = (text: string, secret: string) => createHmac("sha256", secret).update(text, "utf8").digest("hex");

/** The text that is signed for the pay link: the raw (not URL-encoded) values joined with "|". */
export const payText = (p: { ref: string; amount: number; item: string; email: string; ret: string }) => `${p.ref}|${p.amount}|${p.item}|${p.email}|${p.ret}`;

export function buildPayUrl(p: { ref: string; amount: number; item: string; email: string; ret: string }, secret: string) {
  const sig = hmacHex(payText(p), secret);
  const q = new URLSearchParams({ ref: p.ref, amount: String(p.amount), item: p.item, email: p.email, return: p.ret, sig });
  return `${LEVROMART_BASE}/xenia-pay?${q.toString()}`;
}

/** Asks Levromart if a reference was paid. The status request is signed with HMAC-SHA256 of the ref alone. */
export async function levromartVerify(reference: string): Promise<PsVerify> {
  const secret = process.env.XS_PAY_SHARED_SECRET; if (!secret) return { ok: false };
  const q = new URLSearchParams({ ref: reference, sig: hmacHex(reference, secret) });
  const r = await fetch(`${LEVROMART_BASE}/api/xenia-pay-status?${q.toString()}`, { cache: "no-store", signal: AbortSignal.timeout(10000) }).catch(() => null);
  if (!r || !r.ok) return { ok: false };
  const j = (await r.json().catch(() => null)) as { status?: string; amount?: number } | null;
  if (!j || typeof j.status !== "string") return { ok: false };
  // Paystack-style result for the shared credit step: amount in kobo, so it is compared with the stored price.
  return { ok: true, status: j.status === "success" ? "success" : j.status === "failed" ? "failed" : "pending", amount: typeof j.amount === "number" ? Math.round(j.amount * 100) : undefined, currency: "NGN" };
}
