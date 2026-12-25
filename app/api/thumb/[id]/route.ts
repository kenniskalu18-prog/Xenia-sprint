import { HIDDEN } from "@/lib/driveProbe";
import { supabaseServer } from "@/lib/supabase/server";
import { textbookLocked } from "@/lib/textbookLock";
import { driveId } from "@/lib/driveCopies";
import { ImageResponse } from "next/og";
import { createElement as h } from "react";
import { loadNote, autoSectionId } from "@/lib/autoNotesLoad";
import { OWN_DECKS } from "@/lib/ownSlides";
import { readPrivate } from "@/lib/assets";

export const dynamic = "force-dynamic";
const ID = /^[A-Za-z0-9_-]{10,80}$/;

const font = (n: string) => readPrivate(`fonts/${n}`);

/** The first page of a set of handwritten notes, so it is never mistaken for a lecturer's slide. */
async function notebook(module: string, title: string) {
  const [hand, head] = await Promise.all([font("hand.ttf"), font("head.ttf")]);
  const t = title.length > 60 ? title.slice(0, 57) + "..." : title;
  const rule = (y: number) => h("div", { key: y, style: { position: "absolute", left: 0, top: y, width: 640, height: 2, background: "#D9E3F5" } });
  return new ImageResponse(h("div", { style: { width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative", background: "#FFFDF4", padding: "34px 34px 34px 70px" } },
    [120, 180, 240, 300, 360].map(rule),
    h("div", { style: { position: "absolute", left: 44, top: 0, width: 3, height: 400, background: "#F5C2C2" } }),
    h("div", { style: { display: "flex", fontFamily: "Head", fontSize: 40, color: "#2154CC" } }, module),
    h("div", { style: { display: "flex", fontFamily: "Head", fontSize: 68, lineHeight: 1.05, color: "#1C1C21", marginTop: 14 } }, t),
    h("div", { style: { display: "flex", position: "absolute", left: 70, bottom: 30, background: "#FFC800", borderRadius: 14, padding: "8px 22px", fontFamily: "Hand", fontSize: 38, color: "#111" } }, "Handwritten notes")),
    { width: 640, height: 400, fonts: [{ name: "Hand", data: hand, weight: 400 }, { name: "Head", data: head, weight: 700 }], headers: { "Cache-Control": "private, max-age=86400" } });
}

/** First-page preview of a library file, fetched once and cached by the browser and the CDN. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (HIDDEN.has(id)) return new Response("Not found", { status: 404 });
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  if (await textbookLocked(sb, id)) return new Response("Not found", { status: 404 });
  const auto = autoSectionId(id);
  if (auto) { const note = await loadNote(sb, auto); if (!note) return new Response("Not found", { status: 404 }); return notebook(note.module, note.title); }
  if (id.startsWith("own-")) {
    const d = OWN_DECKS.find((x) => x.id === id);
    if (d?.sub.startsWith("Written notes")) return notebook(d.module, d.title);
    return Response.redirect(new URL(`/own/${id.slice(4)}.jpg`, req.url), 307);
  }
  const [a, b] = await Promise.all([
    sb.from("library_items").select("drive_id").eq("drive_id", id).limit(1),
    sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id }])).limit(1),
  ]);
  if (!a.data?.length && !b.data?.length) return new Response("Not found", { status: 404 });
  if (id.startsWith("jd-")) {
    const pic = await readPrivate(`jdeck/${id}.webp`).catch(() => null);
    return pic ? new Response(new Uint8Array(pic), { headers: { "Content-Type": "image/webp", "Cache-Control": "private, max-age=604800" } }) : new Response("Not found", { status: 404 });
  }
  const up = await fetch(`https://drive.google.com/thumbnail?id=${driveId(id)}&sz=w360`, { redirect: "follow" });
  const ct = up.headers.get("content-type") ?? "";
  if (!up.ok || !up.body || !ct.startsWith("image/")) return new Response("Unavailable", { status: 404 });
  return new Response(up.body, { headers: { "Content-Type": ct, "Cache-Control": "private, max-age=604800" } });
}
