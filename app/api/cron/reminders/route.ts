import * as webpush from "web-push";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
type Row = { endpoint: string; p256dh: string; auth: string; streak: number; today: number; goal: number; name: string };

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  webpush.setVapidDetails("mailto:support@xenia-sprint.vercel.app", process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data, error } = await sb.rpc("push_due", { p_secret: secret });
  if (error) return new Response(error.message, { status: 500 });
  let sent = 0, dropped = 0;
  for (const r of (data ?? []) as Row[]) {
    if (r.today >= r.goal) continue; // already did today's goal
    const first = r.name.split(" ")[0];
    const body = r.streak > 0 ? `${first ? first + ", y" : "Y"}our ${r.streak}-day streak ends tonight. Finish a lesson tonight to unlock the next level and keep it.` : `${first ? first + ", t" : "T"}oday's practice is ready. A few minutes is all it takes.`;
    try { await webpush.sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, JSON.stringify({ title: "Xenia Sprint", body, url: "/learn", tag: "daily" })); sent++; }
    catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) { await sb.rpc("push_drop", { p_secret: secret, p_endpoint: r.endpoint }); dropped++; } }
  }
  return Response.json({ sent, dropped });
}
