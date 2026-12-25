// Cloudflare entry: guards the private files, runs the app, and runs the daily jobs.
// @ts-ignore: made by the build (npm run cf:build)
import app from "./.open-next/worker.js";

type Env = { CRON_SECRET?: string };
type Ctx = { waitUntil(p: Promise<unknown>): void; passThroughOnException(): void };
const JOBS: Record<string, string> = { "0 19 * * *": "/api/cron/reminders", "30 3 * * *": "/api/cron/pay-recheck" };
const GUARDED = /^\/+(own|media|pdf|api|admin)(\/|$)/i;

const worker = {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const raw = new URL(req.url).pathname;
    let plain = raw;
    try { for (let i = 0; i < 3; i++) plain = decodeURIComponent(plain); } catch { return new Response("Bad request", { status: 400 }); }
    // The private folder is for the server only, and a guarded address must be written plainly or the plan check would not recognise it.
    if (/_private-/i.test(plain) || (GUARDED.test(plain) && !GUARDED.test(raw)) || /\/\.\.?(\/|$)|\\/.test(plain)) return new Response("Not found", { status: 404 });
    return app.fetch(req, env, ctx);
  },
  async scheduled(event: { cron: string }, env: Env, ctx: Ctx) {
    const path = JOBS[event.cron];
    if (!path || !env.CRON_SECRET) { console.error("job not run", event.cron, env.CRON_SECRET ? "" : "CRON_SECRET is missing"); return; }
    const r: Response = await app.fetch(new Request(`https://xeniasprint.com${path}`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } }), env, ctx);
    console.log("job", path, r.status, (await r.text()).slice(0, 300));
  },
};
export default worker;
