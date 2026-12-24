import { HIDDEN } from "@/lib/driveProbe";
import { supabaseServer } from "@/lib/supabase/server";
import { readFile } from "node:fs/promises";
import { driveId } from "@/lib/driveCopies";
import { loadNote, autoSectionId } from "@/lib/autoNotesLoad";
import { notesPdf } from "@/lib/autoNotes";
import { hasConverted, convertedPath } from "@/lib/driveProbe";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const ID = /^[A-Za-z0-9_-]{10,80}$/;

/** Streams a class file to signed-in learners without exposing its name or a Drive link. Only files that belong to the library are served. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (HIDDEN.has(id)) return new Response("Not found", { status: 404 });
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  const auto = autoSectionId(id);
  if (auto) { const note = await loadNote(sb, auto); if (!note || !note.facts.length) return new Response("Not found", { status: 404 }); return new Response(Buffer.from(await notesPdf(note)), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" } }); }
  if (id.startsWith("own-")) return Response.redirect(new URL(`/own/${id.slice(4)}.pdf`, req.url), 307);
  const [a, b] = await Promise.all([
    sb.from("library_items").select("drive_id").eq("drive_id", id).limit(1),
    sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id }])).limit(1),
  ]);
  if (!a.data?.length && !b.data?.length) return new Response("Not found", { status: 404 });
  if (hasConverted(id)) {
    const buf = await readFile(convertedPath(id));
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
  const src = driveId(id);
  const range = req.headers.get("range");
  const headers: Record<string, string> = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36" };
  if (range) headers.Range = range;
  const isHtml = (r: Response) => (r.headers.get("content-type") ?? "").includes("text/html");
  const urls = [
    `https://drive.usercontent.google.com/download?id=${src}&export=download&authuser=0&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${src}&confirm=t`,
  ];
  let up: Response | null = null;
  let cookie = "";
  for (const u of urls) {
    let r = await fetch(u, { headers, redirect: "follow" });
    if (r.ok && isHtml(r)) {
      // Drive's "can't scan for viruses" page carries a form with a one-time token; follow it.
      const html = await r.text();
      const sc = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
      cookie = sc;
      const m = html.match(/<form[^>]*id="download-form"[^>]*action="([^"]+)"/) || html.match(/<form[^>]*action="([^"]+)"[^>]*id="download-form"/);
      if (m) {
        const inputs = [...html.matchAll(/<input[^>]*type="hidden"[^>]*name="([^"]+)"[^>]*value="([^"]*)"/g)];
        const q = new URLSearchParams(inputs.map((x) => [x[1], x[2].replace(/&amp;/g, "&")] as [string, string]));
        const target = m[1].replace(/&amp;/g, "&") + (m[1].includes("?") ? "&" : "?") + q.toString();
        r = await fetch(target, { headers: cookie ? { ...headers, Cookie: cookie } : headers, redirect: "follow" });
      } else { console.error("drive-html", id, r.status, html.slice(0, 200).replace(/\s+/g, " ")); continue; }
    }
    if (r.ok && r.body && !isHtml(r)) { up = r; break; }
    console.error("drive-fail", id, r.status, r.headers.get("content-type"));
  }
  if (!up) return new Response("Unavailable", { status: 415 });
  const h = new Headers({ "Content-Type": "application/pdf", "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" });
  for (const k of ["content-length", "content-range"]) { const v = up.headers.get(k); if (v) h.set(k, v); }
  return new Response(up.body, { status: up.status, headers: h });
}
