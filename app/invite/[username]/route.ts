import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

/** Invite link. Signed-in people are connected straight away; new people sign up first, and the connection is made the moment they are in. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ username: string }> }) {
  const raw = (await ctx.params).username;
  const username = /^[A-Za-z0-9_.-]{1,30}$/.test(raw) ? raw : "";
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const res = NextResponse.redirect(new URL(data?.claims?.sub ? "/friends/streaks" : "/signup", req.url));
  if (username) res.cookies.set("xs-invite", username, { path: "/", maxAge: 60 * 60 * 24 * 14, sameSite: "lax", httpOnly: false });
  return res;
}
