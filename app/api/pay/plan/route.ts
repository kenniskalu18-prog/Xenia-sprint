import { randomUUID } from "node:crypto";
import { supabaseServer } from "@/lib/supabase/server";
import { payDb, paySecret } from "@/lib/pay/server";
import { plansOn } from "@/lib/pay/planServer";

export const dynamic = "force-dynamic";

/** Starts a plan payment. The client only names the plan; the database sets the price. */
export async function POST(req: Request) {
  if (!plansOn()) return Response.json({ error: "Payments are not set up yet. Nothing is locked until they are." }, { status: 503 });
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return Response.json({ error: "Sign in first." }, { status: 401 });
  let body: { plan?: unknown; auto?: unknown } = {};
  try { body = await req.json(); } catch { /* empty */ }
  const plan = String(body.plan ?? ""); const auto = body.auto !== false;
  if (!["bronze", "silver", "gold", "diamond"].includes(plan)) return Response.json({ error: "Unknown plan." }, { status: 400 });
  const reference = "xsp_" + randomUUID().replace(/-/g, "");
  const { data: kobo, error } = await payDb().rpc("sub_create", { p_secret: paySecret(), p_user: user.id, p_plan: plan, p_reference: reference, p_auto: auto });
  if (error) return Response.json({ error: /too many/i.test(error.message) ? "Too many tries. Wait a few minutes." : /not started/i.test(error.message) ? "You can pay once the free month has started." : "Could not start the payment." }, { status: 429 });
  const origin = new URL(req.url).origin;
  const r = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
    // Only a card can be charged again, so automatic renewal offers card only. Otherwise every method is offered.
    body: JSON.stringify({ email: user.email, amount: kobo, currency: "NGN", reference, callback_url: `${origin}/plans?ref=${reference}`, ...(auto ? { channels: ["card"] } : {}), metadata: { app: "xenia-sprint", player_id: user.id, plan }, ...(process.env.PAYSTACK_SUBACCOUNT ? { subaccount: process.env.PAYSTACK_SUBACCOUNT } : {}) }),
  }).catch(() => null);
  const j = r ? ((await r.json().catch(() => null)) as { status?: boolean; data?: { authorization_url?: string } } | null) : null;
  if (!r?.ok || !j?.status || !j.data?.authorization_url) return Response.json({ error: "Paystack could not start the payment. Try again." }, { status: 502 });
  return Response.json({ url: j.data.authorization_url });
}
