import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refreshes the auth session cookie and gates signed-in areas.
const PUBLIC = ["/", "/login", "/signup", "/privacy", "/terms", "/help", "/auth", "/offline", "/invite", "/api/cron", "/og", "/preview"];
const BOT = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|skypeuripreview|pinterest|googlebot/i;
export async function proxy(req: NextRequest) {
  const bp = req.nextUrl.pathname.match(/^\/(s|invite)\/([^/]+)$/);
  if (bp && BOT.test(req.headers.get("user-agent") ?? "")) { const u = req.nextUrl.clone(); u.pathname = `/preview/${bp[1]}/${bp[2]}`; u.search = ""; return NextResponse.rewrite(u); }
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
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
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:png|svg|jpg|jpeg|webp|gif|ico)$).*)"] };
