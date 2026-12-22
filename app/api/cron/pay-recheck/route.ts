import { paystackVerify } from "@/lib/pay/verify";
import { levromartOn, levromartVerify } from "@/lib/pay/levromart";
import { renewDue, settleOpen } from "@/lib/pay/planServer";
import { payDb, paySecret, payReady, settle } from "@/lib/pay/server";

export const dynamic = "force-dynamic";

/** Scheduled sweep for players who paid and never came back. Vercel sends the CRON_SECRET as a bearer token. */
export async function GET(req: Request) {
  if (!payReady() || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("no", { status: 401 });
  const { data } = await payDb().rpc("purchase_open", { p_secret: paySecret(), p_user: null });
  let credited = 0, checked = 0;
  for (const ref of (Array.isArray(data) ? data : []) as string[]) {
    checked++;
    const out = levromartOn() ? await settle(ref, "", levromartVerify) : await settle(ref, process.env.PAYSTACK_SECRET_KEY!, paystackVerify);
    if (out.verdict === "credited") credited++;
  }
  await settleOpen(null);
  const plans = await renewDue();
  return Response.json({ checked, credited, plans });
}
