import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

/** A staff session that was never confirmed by email is ended here (cookies can only be cleared in a route). */
export async function GET(req: NextRequest) {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const id = data?.claims?.sub as string | undefined;
  if (id) {
    const { error } = await sb.from("user_roles").select("role").eq("user_id", id).limit(1);
    if (!error || !/from your email/i.test(error.message)) return NextResponse.redirect(new URL("/learn", req.url));
    await sb.auth.signOut({ scope: "local" });
  }
  return NextResponse.redirect(new URL("/login?verify=1", req.url));
}
