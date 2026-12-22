import { randomUUID } from "node:crypto";
import { supabaseServer } from "@/lib/supabase/server";
import { payDb, paySecret } from "@/lib/pay/server";
import { plansOn } from "@/lib/pay/planServer";
import { buildPayUrl } from "@/lib/pay/levromart";

export const dynamic = "force-dynamic";

/** Starts a plan payment. The client only names the plan; the database sets the price. */
export async function POST(req: Request) {
  if (!plansOn()) return Response.json({ error: "Payments are not set up yet. Nothing is locked until they are." }, { status: 503 });
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user?.email) return Response.json({ error: "Sign in first." }, { status: 401 });
  let body: { plan?: unknown } = {};
  try { body = await req.json(); } catch { /* empty */ }
  const plan = String(body.plan ?? "");
  if (!["bronze", "silver", "gold", "diamond"].includes(plan)) return Response.json({ error: "Unknown plan." }, { status: 400 });
  const reference = "xsp_" + randomUUID().replace(/-/g, "");
  const { data: kobo, error } = await payDb().rpc("sub_create", { p_secret: paySecret(), p_user: user.id, p_plan: plan, p_reference: reference, p_auto: false });
  if (error) return Response.json({ error: /too many/i.test(error.message) ? "Too many tries. Wait a few minutes." : /not started/i.test(error.message) ? "You can pay once the free month has started." : "Could not start the payment." }, { status: 429 });
  const origin = new URL(req.url).origin;
  // Levromart hosts the payment page and runs Paystack. The signed link carries the price from the database.
  const url = buildPayUrl({ ref: reference, amount: Number(kobo) / 100, item: `plan_${plan}`, email: user.email, ret: `${origin}/plans?ref=${reference}` }, process.env.XS_PAY_SHARED_SECRET!);
  return Response.json({ url });
}
