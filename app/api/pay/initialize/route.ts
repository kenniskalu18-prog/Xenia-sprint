import { randomUUID } from "node:crypto";
import { supabaseServer } from "@/lib/supabase/server";
import { packById, toKobo } from "@/lib/pay/packs";
import { payDb, paySecret, payReady } from "@/lib/pay/server";
import { buildPayUrl, levromartOn } from "@/lib/pay/levromart";

export const dynamic = "force-dynamic";
const hits = new Map<string, number[]>();   // per-instance limiter; the database also limits to 6 per 10 minutes

export async function POST(req: Request) {
  if (!payReady()) return Response.json({ error: "Payments are not set up yet." }, { status: 503 });
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user || !user.email) return Response.json({ error: "Sign in first." }, { status: 401 });
  const now = Date.now(); const mine = (hits.get(user.id) ?? []).filter((t) => now - t < 60000);
  if (mine.length >= 4) return Response.json({ error: "Too many tries. Wait a minute." }, { status: 429 });
  hits.set(user.id, [...mine, now]);
  let body: { packId?: unknown } = {};
  try { body = await req.json(); } catch { /* empty */ }
  const pack = packById(body.packId);                       // the client only names a pack; price comes from the server list
  if (!pack) return Response.json({ error: "Unknown pack." }, { status: 400 });
  const reference = "xs_" + randomUUID().replace(/-/g, "");
  const kobo = toKobo(pack.naira);
  const db = payDb();
  const { error } = await db.rpc("purchase_create", { p_secret: paySecret(), p_user: user.id, p_email: user.email, p_pack: pack.id, p_gems: pack.gems, p_amount_kobo: kobo, p_reference: reference });
  if (error) return Response.json({ error: /too many/i.test(error.message) ? "Too many tries. Wait a few minutes." : "Could not start the payment." }, { status: /too many/i.test(error.message) ? 429 : 500 });
  const origin = new URL(req.url).origin;
  if (levromartOn()) {   // Levromart hosts the payment page; the price and signature are made here, never in the app
    const url = buildPayUrl({ ref: reference, amount: pack.naira, item: pack.id, email: user.email, ret: `${origin}/shop/paid?ref=${reference}` }, process.env.XS_PAY_SHARED_SECRET!);
    await db.rpc("pay_log", { p_secret: paySecret(), p_ref: reference, p_event: "initialize", p_ok: true, p_note: "levromart " + pack.id });
    return Response.json({ url, reference });
  }
  if (!process.env.PAYSTACK_SUBACCOUNT) return Response.json({ error: "Payments are not open yet." }, { status: 503 });
  const r = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: user.email, amount: kobo, currency: "NGN", reference, callback_url: `${origin}/shop/paid?ref=${reference}`, metadata: { app: "xenia-sprint", player_id: user.id, pack_id: pack.id }, subaccount: process.env.PAYSTACK_SUBACCOUNT }),
  }).catch(() => null);
  const j = r ? ((await r.json().catch(() => null)) as { status?: boolean; data?: { authorization_url?: string } } | null) : null;
  if (!r || !r.ok || !j?.status || !j.data?.authorization_url) {
    await db.rpc("pay_log", { p_secret: paySecret(), p_ref: reference, p_event: "initialize", p_ok: false, p_note: `paystack http ${r?.status ?? "none"}` });
    return Response.json({ error: "Paystack could not start the payment. Try again." }, { status: 502 });
  }
  await db.rpc("pay_log", { p_secret: paySecret(), p_ref: reference, p_event: "initialize", p_ok: true, p_note: pack.id });
  return Response.json({ url: j.data.authorization_url, reference });
}
