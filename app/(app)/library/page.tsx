import { requireUser } from "@/lib/session";
import { LibraryView, type LibItem } from "@/components/LibraryView";

export const metadata = { title: "Library" };
type Slide = { id: string; title: string; kind?: "slides" | "textbook"; note?: string; page?: number };
type Vid = { id: string; title: string; channel?: string };
export default async function Library() {
  const { sb } = await requireUser();
  const [{ data: mods }, { data: lessons }, { data: secs }, { data: extra }] = await Promise.all([
    sb.from("modules").select("id,code"),
    sb.from("lessons").select("id,title,position,module_id").eq("status", "published"),
    sb.from("lesson_sections").select("lesson_id,position,title,slides,videos").order("position"),
    sb.from("library_items").select("kind,drive_id,title,module_code,topic,sort,keywords"),
  ]);
  const code = new Map((mods ?? []).map((m) => [m.id as string, m.code as string]));
  const les = new Map((lessons ?? []).map((l) => [l.id as string, l]));
  const map = new Map<string, LibItem>();
  const add = (it: LibItem, where: string) => { const ex = map.get(it.key); if (!ex) map.set(it.key, { ...it, where }); else if (!ex.where.includes(where)) ex.where += `; ${where}`; };
  for (const s of secs ?? []) {
    const l = les.get(s.lesson_id as string); if (!l) continue;
    const m = code.get(l.module_id as string) ?? "";
    const where = `${l.title}: ${s.title}`;
    for (const x of (s.slides as Slide[]) ?? []) { const kind = x.kind === "textbook" ? "textbook" : "slides"; add({ key: `${kind}-${x.id}`, kind, title: x.title, id: x.id, module: m, topic: l.title as string, sort: l.position as number, where: "", note: kind === "textbook" ? x.note : undefined }, where); }
    for (const v of (s.videos as Vid[]) ?? []) add({ key: `video-${v.id}`, kind: "video", title: v.title, id: v.id, module: m, topic: l.title as string, sort: l.position as number, where: "", channel: v.channel }, where);
  }
  for (const e of extra ?? []) { const k = `${e.kind}-${e.drive_id}`; if (!map.has(k)) map.set(k, { key: k, kind: e.kind as "slides" | "textbook", title: e.title as string, id: e.drive_id as string, module: e.module_code as string, topic: e.topic as string, sort: e.sort as number, where: e.keywords as string }); else { const ex = map.get(k)!; ex.where += `; ${e.keywords}`; } }
  const items = [...map.values()].map((i) => ({ ...i, where: i.where.replace(/^; /, "") }));
  return (<>
    <header><h1 className="text-2xl font-black">Library</h1><p className="text-sm font-semibold text-muted">All slides, textbooks and videos in one place, arranged by module and topic. Search by name or keyword.</p></header>
    <LibraryView items={items} />
  </>);
}
