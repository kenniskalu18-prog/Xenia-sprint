import { HIDDEN } from "@/lib/driveProbe";
import { supabaseServer } from "@/lib/supabase/server";
import { driveId } from "@/lib/driveCopies";
import { ImageResponse } from "next/og";
import { createElement as h } from "react";
import { loadNote, autoSectionId } from "@/lib/autoNotesLoad";

export const dynamic = "force-dynamic";
const ID = /^[A-Za-z0-9_-]{10,80}$/;

/** First-page preview of a library file, fetched once and cached by the browser and the CDN. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (HIDDEN.has(id)) return new Response("Not found", { status: 404 });
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  const auto = autoSectionId(id);
  if (auto) {
    const note = await loadNote(sb, auto); if (!note) return new Response("Not found", { status: 404 });
    const col = note.module.startsWith("ANA") ? "#8C5CD9" : note.module.startsWith("PHS") ? "#E5736A" : "#1F73D9";
    const t = note.title.length > 70 ? note.title.slice(0, 67) + "..." : note.title;
    return new ImageResponse(h("div", { style: { width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#F5F5FA", padding: 36, borderTop: `14px solid ${col}` } },
      h("div", { style: { display: "flex", fontSize: 22, fontWeight: 700, color: col } }, `${note.module}  |  Written notes`),
      h("div", { style: { display: "flex", width: 80, height: 8, background: "#FFC800", marginTop: 14 } }),
      h("div", { style: { display: "flex", fontSize: 44, fontWeight: 800, color: "#121216", marginTop: 26, lineHeight: 1.15 } }, t)),
      { width: 640, height: 360, headers: { "Cache-Control": "private, max-age=604800" } });
  }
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
