import { levromartVerify } from "@/lib/pay/levromart";
import { settleOpen } from "@/lib/pay/planServer";
import { payDb, paySecret, payReady, settle } from "@/lib/pay/server";

export const dynamic = "force-dynamic";

/** Scheduled sweep for players who paid and never came back. Vercel sends the CRON_SECRET as a bearer token. */
export async function GET(req: Request) {
  if (!payReady() || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("no", { status: 401 });
  const { data } = await payDb().rpc("purchase_open", { p_secret: paySecret(), p_user: null });
  let credited = 0, checked = 0;
  for (const ref of (Array.isArray(data) ? data : []) as string[]) {
    checked++;
    const out = await settle(ref, "", levromartVerify);
    if (out.verdict === "credited") credited++;
  }
  await settleOpen(null);
  return Response.json({ checked, credited });
}
