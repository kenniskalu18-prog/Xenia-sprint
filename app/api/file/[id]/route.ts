import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const ID = /^[A-Za-z0-9_-]{10,80}$/;

/** Streams a class file to signed-in learners without exposing its name or a Drive link. Only files that belong to the library are served. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  const [a, b] = await Promise.all([
    sb.from("library_items").select("drive_id").eq("drive_id", id).limit(1),
    sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id }])).limit(1),
  ]);
  if (!a.data?.length && !b.data?.length) return new Response("Not found", { status: 404 });
  const range = req.headers.get("range");
  const up = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`, { headers: range ? { Range: range } : {}, redirect: "follow" });
  const ct = up.headers.get("content-type") ?? "";
  if (!up.ok || !up.body || ct.includes("text/html")) return new Response("Unavailable", { status: 415 });
  const h = new Headers({ "Content-Type": "application/pdf", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" });
  for (const k of ["content-length", "content-range"]) { const v = up.headers.get(k); if (v) h.set(k, v); }
  return new Response(up.body, { status: up.status, headers: h });
}
