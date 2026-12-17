import { supabaseServer } from "@/lib/supabase/server";
import { driveId } from "@/lib/driveCopies";

export const dynamic = "force-dynamic";
const ID = /^[A-Za-z0-9_-]{10,80}$/;

/** First-page preview of a library file, fetched once and cached by the browser and the CDN. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  if (id.startsWith("own-")) return Response.redirect(new URL(`/own/${id.slice(4)}.jpg`, req.url), 307);
  const [a, b] = await Promise.all([
    sb.from("library_items").select("drive_id").eq("drive_id", id).limit(1),
    sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id }])).limit(1),
  ]);
  if (!a.data?.length && !b.data?.length) return new Response("Not found", { status: 404 });
  const up = await fetch(`https://drive.google.com/thumbnail?id=${driveId(id)}&sz=w360`, { redirect: "follow" });
  const ct = up.headers.get("content-type") ?? "";
  if (!up.ok || !up.body || !ct.startsWith("image/")) return new Response("Unavailable", { status: 404 });
  return new Response(up.body, { headers: { "Content-Type": ct, "Cache-Control": "private, max-age=604800" } });
}
