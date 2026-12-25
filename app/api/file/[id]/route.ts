import { PDFDocument, PDFDict, PDFName, PDFNumber } from "pdf-lib";
import { isFreeNote } from "@/lib/freeNotes";
import { HIDDEN } from "@/lib/driveProbe";
import { supabaseServer } from "@/lib/supabase/server";
import { textbookLocked } from "@/lib/textbookLock";
import { readAsset } from "@/lib/assets";
import { driveId } from "@/lib/driveCopies";
import { autoSectionId } from "@/lib/autoNotesLoad";
import { handPdf, type HandData } from "@/lib/handNotes";
import { loadSection, loadDeck } from "@/lib/handNotesLoad";
import { hasConverted } from "@/lib/driveProbe";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
const ID = /^[A-Za-z0-9_-]{10,80}$/;

async function withDiagrams(made: Uint8Array, stored: URL, cookie: string) {
  // Vercel carries only a few of the ready-made decks inside this function, so the rest are fetched from the site itself.
  const file = await readAsset("own", stored.pathname.slice("/own/".length)).catch(async () => {
    const res = await fetch(stored, { headers: { cookie } }); if (!res.ok) throw new Error(`file ${stored.pathname} ${res.status}`);
    return res.arrayBuffer();
  });
  const old = await PDFDocument.load(file);
  // 1280 wide is the paper background; any other picture is a diagram.
  const pick = old.getPages().flatMap((p, i) => {
    const x = p.node.Resources()?.lookupMaybe(PDFName.of("XObject"), PDFDict);
    const has = x?.keys().some((k) => { const d = (x.lookup(k) as unknown as { dict?: PDFDict }).dict; const w = d?.lookupMaybe(PDFName.of("Width"), PDFNumber)?.asNumber() ?? 0; return w > 200 && w !== 1280; });
    return has ? [i] : [];
  });
  if (!pick.length) return made;
  const doc = await PDFDocument.load(made);
  for (const p of await doc.copyPages(old, pick)) doc.addPage(p);
  return doc.save();
}

/** A written deck as tall pages. Diagram pages of the ready-made file are kept at the end. */
async function written(note: HandData, stored?: URL, cookie = "") {
  let out = await handPdf(note);
  if (stored) out = await withDiagrams(out, stored, cookie).catch(() => out);
  return new Response(Buffer.from(out), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, max-age=3600", "Content-Disposition": "inline" } });
}

/** Streams a class file to signed-in learners without exposing its name or a Drive link. Only files that belong to the library are served. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (HIDDEN.has(id)) return new Response("Not found", { status: 404 });
  if (!ID.test(id)) return new Response("Not found", { status: 404 });
  const sb = await supabaseServer();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return new Response("Unauthorized", { status: 401 });
  if (await textbookLocked(sb, id)) return new Response("Not found", { status: 404 });
  // In free mode only the first slide of each module opens; textbooks, notes and everything else need a plan.
  const { data: access } = await sb.rpc("has_access");
  if (access === false) {
    if (!isFreeNote(id)) return new Response("Not found", { status: 404 });
    // The first three pages of the one free note of a module. The rest is never sent.
    const full = await PDFDocument.load(await readAsset("own", `${id.slice(4)}.pdf`));
    const cut = await PDFDocument.create();
    for (const p of await cut.copyPages(full, full.getPageIndices().slice(0, 3))) cut.addPage(p);
    return new Response(Buffer.from(await cut.save()), { headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store", "Content-Disposition": "inline" } });
  }
  const auto = autoSectionId(id);
  if (auto) { const note = await loadSection(sb, auto); if (!note) return new Response("Not found", { status: 404 }); return written(note); }
  if (id.startsWith("own-")) {
    const stored = new URL(`/own/${id.slice(4)}.pdf`, req.url);
    try { const note = await loadDeck(sb, id); if (note) return await written(note, stored, req.headers.get("cookie") ?? ""); } catch (e) { console.error("hand-notes", id, e); }
    return Response.redirect(stored, 307);
  }
  const [a, b] = await Promise.all([
    sb.from("library_items").select("drive_id").eq("drive_id", id).limit(1),
    sb.from("lesson_sections").select("id").contains("slides", JSON.stringify([{ id }])).limit(1),
  ]);
  if (!a.data?.length && !b.data?.length) return new Response("Not found", { status: 404 });
  if (hasConverted(id)) {
    const buf = await readAsset("ppt", `${id}.pdf`);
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
