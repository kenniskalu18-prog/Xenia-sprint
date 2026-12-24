import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (code) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/learn", req.url));
    return NextResponse.redirect(new URL("/login?error=link", req.url));
  }
  // The newer links carry the sign-in after "#", which only the browser can read. It is kept across this redirect.
  return NextResponse.redirect(new URL("/auth/finish", req.url));
}
