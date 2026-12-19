import * as webpush from "web-push";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
type Row = { nid: string; title: string; body: string | null; link: string; endpoint: string; p256dh: string; auth: string };
let last = 0;

/** Sends a phone push for every notification that has not gone out yet. Any signed-in app instance pokes this every few seconds; it does nothing when the queue is empty. */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY; const priv = process.env.VAPID_PRIVATE_KEY;
  if (!secret || !pub || !priv) return Response.json({ sent: 0 });
  if (!req.headers.get("cookie")) return new Response("Unauthorized", { status: 401 });
  const now = Date.now(); if (now - last < 8000) return Response.json({ sent: 0 }); last = now;   // one pass at a time, per instance
  webpush.setVapidDetails("mailto:support@xenia-sprint.vercel.app", pub, priv);
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  const { data, error } = await sb.rpc("push_pending", { p_secret: secret });
  if (error || !data?.length) return Response.json({ sent: 0 });
  await sb.rpc("push_mark", { p_secret: secret });
  let sent = 0;
  for (const r of data as Row[]) {
    try { await webpush.sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, JSON.stringify({ title: r.title, body: r.body ?? "", url: r.link })); sent++; }
    catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await sb.rpc("push_drop", { p_secret: secret, p_endpoint: r.endpoint }); }
  }
  return Response.json({ sent });
}
