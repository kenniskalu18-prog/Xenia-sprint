import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { withTimeout } from "@/lib/supabase/timeout";

// Refreshes the auth session cookie and gates signed-in areas.
const PUBLIC = ["/", "/.well-known", "/login", "/signup", "/forgot", "/reset", "/privacy", "/terms", "/delete-account", "/help", "/auth", "/offline", "/invite", "/api/cron", "/og", "/og-mascot", "/preview", "/xf"];
// /api/file checks the plan itself, because one short note per module is free. Lesson pictures are free; file covers are not.
// Not /pdf/: that is the reader itself, which free accounts need for their pages.
const PAID_FILES = ["/own/", "/media/sc-", "/media/jp-", "/api/thumb/"];
const BOT = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|skypeuripreview|pinterest|googlebot/i;
export async function proxy(req: NextRequest) {
  const bp = req.nextUrl.pathname.match(/^\/(s|invite)\/([^/]+)$/);
  if (bp && BOT.test(req.headers.get("user-agent") ?? "")) { const u = req.nextUrl.clone(); u.pathname = `/preview/${bp[1]}/${bp[2]}`; u.search = ""; return NextResponse.rewrite(u); }
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    global: { fetch: withTimeout },
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  const path = req.nextUrl.pathname;
  const isPublic = PUBLIC.some((p) => path === p || (p !== "/" && path.startsWith(p + "/")));
  if (!data?.claims && !isPublic) {
    const url = req.nextUrl.clone(); url.pathname = "/login"; return NextResponse.redirect(url);
  }
  if (data?.claims && (path === "/login" || path === "/signup")) { const url = req.nextUrl.clone(); url.pathname = "/learn"; url.search = ""; return NextResponse.redirect(url); }
  // Files are part of the paid app too: without a plan they cannot be opened even with the direct address.
  if (data?.claims && PAID_FILES.some((p) => path.startsWith(p))) {
    const { data: ok } = await supabase.rpc("has_access");
    if (ok === false) return new NextResponse("A plan is needed to open this.", { status: 402 });
  }
  return res;
}
export const config = { matcher: ["/own/:path*", "/pdf/:path*", "/media/:path*", "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:png|svg|jpg|jpeg|webp|gif|ico)$).*)"] };
