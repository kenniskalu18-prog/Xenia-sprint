import { readFile } from "node:fs/promises";
import path from "node:path";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const ID = /^jd-[A-Za-z0-9_-]{6,77}$/;

/** Class files of the JUPEB level. They have their own function so the main file server stays under the size limit; /api/file/jd-* is rewritten here. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  const { data: access } = await sb.rpc("has_access");
  if (access === false && !((await sb.rpc("free_open_ids")).data as string[] | null)?.includes(id)) return new Response("Not found", { status: 404 });
  // The row policies decide who may see a lesson, so a file is served only to someone who can open a lesson that lists it.
  const { data } = await sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id }])).limit(1);
  if (!data?.length) return new Response("Not found", { status: 404 });
  const buf = await readFile(path.join(process.cwd(), "private-assets", "jdeck", `${id}.pdf`)).catch(() => null);
  if (!buf) return new Response("Not found", { status: 404 });
  const h = new Headers({ "Content-Type": "application/pdf", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" });
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (m && (m[1] || m[2])) {
    const n = buf.length;
    const start = m[1] ? Math.min(+m[1], n - 1) : Math.max(0, n - +m[2]);
    const end = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    h.set("Content-Range", `bytes ${start}-${end}/${n}`); h.set("Content-Length", String(end - start + 1));
    return new Response(new Uint8Array(buf.subarray(start, end + 1)), { status: 206, headers: h });
  }
  h.set("Content-Length", String(buf.length));
  return new Response(new Uint8Array(buf), { headers: h });
}
