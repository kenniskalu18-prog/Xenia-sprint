import { supabaseServer } from "@/lib/supabase/server";
import { paystackVerify } from "@/lib/pay/verify";
import { settle, payReady } from "@/lib/pay/server";
import { levromartOn, levromartVerify } from "@/lib/pay/levromart";

export const dynamic = "force-dynamic";

/** The callback page asks this. It only reads what the server stored. If the webhook is late or this app has none, the server itself asks Paystack (never the browser's word). */
export async function GET(req: Request) {
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  if (!/^xs_[a-z0-9]{10,64}$/.test(ref)) return Response.json({ status: "unknown" });
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return Response.json({ status: "unknown" }, { status: 401 });
  let { data } = await sb.rpc("purchase_status", { p_ref: ref });
  let st = data as { status: string; gems?: number; age?: number } | null;
  if (st?.status === "pending" && (st.age ?? 0) > 1 && payReady()) {
    await (levromartOn() ? settle(ref, "", levromartVerify) : settle(ref, process.env.PAYSTACK_SECRET_KEY!, paystackVerify));
    ({ data } = await sb.rpc("purchase_status", { p_ref: ref })); st = data as typeof st;
  }
  return Response.json(st ?? { status: "unknown" });
}
