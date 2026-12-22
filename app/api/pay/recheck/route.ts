import { renewDue, settleOpen } from "@/lib/pay/planServer";
import { supabaseServer } from "@/lib/supabase/server";
import { paystackVerify } from "@/lib/pay/verify";
import { levromartOn, levromartVerify } from "@/lib/pay/levromart";
import { payDb, paySecret, payReady, settle } from "@/lib/pay/server";

export const dynamic = "force-dynamic";

/** The signed-in player's own unfinished purchases (last 24 hours) are checked again with the payment side. Safe to call any time: gems are given once only. */
export async function POST() {
  if (!payReady()) return Response.json({ credited: 0 });
  const sb = await supabaseServer(); const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ credited: 0 }, { status: 401 });
  const { data } = await payDb().rpc("purchase_open", { p_secret: paySecret(), p_user: user.id });
  let credited = 0;
  for (const ref of (Array.isArray(data) ? data : []).slice(0, 10) as string[]) {
    const out = levromartOn() ? await settle(ref, "", levromartVerify) : await settle(ref, process.env.PAYSTACK_SECRET_KEY!, paystackVerify);
    if (out.verdict === "credited") credited++;
  }
  credited += await settleOpen(user.id);
  credited += (await renewDue()).renewed;   // a plan that has just ended renews now, not at the nightly sweep
  return Response.json({ credited });
}
