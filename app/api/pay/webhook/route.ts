import { signatureOk, paystackVerify } from "@/lib/pay/verify";
import { settlePlan } from "@/lib/pay/planServer";
import { payDb, paySecret, settle } from "@/lib/pay/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !process.env.CRON_SECRET) return new Response("not configured", { status: 503 });
  const raw = await req.text();                                           // the RAW body: the signature covers these exact bytes
  if (!signatureOk(raw, req.headers.get("x-paystack-signature"), secret)) return new Response("bad signature", { status: 401 });
  let ev: { event?: string; data?: { reference?: string } };
  try { ev = JSON.parse(raw); } catch { return new Response("ok"); }
  const ref = ev.data?.reference;
  if (ev.event !== "charge.success" || !ref || typeof ref !== "string") return new Response("ok");   // only charge.success matters
  if (ref.startsWith("xsp_")) return (await settlePlan(ref)) === "retry" ? new Response("retry", { status: 500 }) : new Response("ok");
  const out = await settle(ref, secret, paystackVerify);                  // verify with Paystack, then credit once
  await payDb().rpc("pay_log", { p_secret: paySecret(), p_ref: ref, p_event: "webhook", p_ok: out.verdict === "credited" || out.verdict === "already", p_note: out.verdict });
  if (out.verdict === "retry") return new Response("retry", { status: 500 });   // Paystack will send it again
  return new Response("ok");
}
