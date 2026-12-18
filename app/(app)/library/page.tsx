import Link from "next/link";
import { requireUser } from "@/lib/session";
import { LibrarySearch, type SItem } from "@/components/LibrarySearch";
import { Icon } from "@/components/Icons";
import { moduleCover } from "@/lib/moduleArt";
import { LibraryModules, type Group } from "@/components/LibraryModules";

export const metadata = { title: "Library" };
export default async function LibraryHome() {
  const { sb, user, isStaff } = await requireUser();
  const [{ data: courses }, { data: mods }, { data: enr }] = await Promise.all([
    sb.from("courses").select("id,slug,title,description,position").order("position"),
    sb.from("modules").select("id,course_id,code,title,position,status").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
  ]);
  const mine = new Set((enr ?? []).map((e) => e.course_id as string));
  const list = (courses ?? []).filter((c) => isStaff || mine.has(c.id as string));
  const codes = (mods ?? []).filter((m) => list.some((c) => c.id === m.course_id) && m.code && m.status !== "archived").map((m) => m.code as string);
  const { data: li } = codes.length ? await sb.from("library_items").select("kind,drive_id,title,topic,module_code").in("module_code", codes) : { data: [] };
  const [{ data: pr }, { data: tt }] = await Promise.all([sb.from("library_progress").select("module_code,created_at").eq("user_id", user.id).not("item_key", "like", "textbook-%").not("item_key", "like", "slides-bk-%").order("created_at", { ascending: false }).limit(500), sb.from("library_totals").select("module_code,total").eq("user_id", user.id)]);
  const doneBy = new Map<string, number>(); for (const r of pr ?? []) if (r.module_code) doneBy.set(r.module_code as string, (doneBy.get(r.module_code as string) ?? 0) + 1);
  const totBy = new Map((tt ?? []).map((r) => [r.module_code as string, r.total as number]));
  const countBy = new Map<string, number>(); for (const e of li ?? []) if (e.kind !== "textbook") countBy.set(e.module_code as string, (countBy.get(e.module_code as string) ?? 0) + 1);
  // The saved total is exact (it is set when a module's library is opened); until then the number of listed items stands in for it.
  const totalOf = (code: string) => totBy.get(code) ?? countBy.get(code) ?? 0;
  const pct = (code: string) => { const t = totalOf(code); return t ? Math.min(100, Math.round(((doneBy.get(code) ?? 0) / t) * 100)) : 0; };
  const allT = codes.reduce((a, c) => a + totalOf(c), 0), allD = codes.reduce((a, c) => a + Math.min(doneBy.get(c) ?? 0, totalOf(c)), 0);
  const overall = allT ? Math.min(100, Math.round((allD / allT) * 100)) : 0;
  const recent: string[] = []; for (const r of pr ?? []) { const c = r.module_code as string | null; if (c && !recent.includes(c)) recent.push(c); }
  const groups: Group[] = list.map((c) => ({ id: c.id as string, title: c.title as string, tiles: (mods ?? []).filter((m) => m.course_id === c.id && m.code && m.status !== "archived").map((m) => ({ code: m.code as string, title: m.title as string, cover: moduleCover(m.code as string, c.slug as string), pct: pct(m.code as string) })) })).filter((g) => g.tiles.length > 0);
  const items: SItem[] = (li ?? []).map((e) => ({ kind: e.kind as SItem["kind"], title: e.title as string, id: e.drive_id as string, code: e.module_code as string, topic: (e.topic as string) ?? "" }));
  return (<>
    <header><h1 className="text-2xl font-black">Library</h1><p className="text-sm font-semibold text-muted">Choose a course, then a module. Each module has its own slides, textbooks and videos.</p></header>
    {list.length > 0 && <Link href="/blitz" className="blitz-banner" aria-label="Blitz: mix topics from any modules"><span className="blitz-ic"><Icon name="bolt" size={28} /></span><span className="min-w-0 flex-1"><span className="blitz-t">Blitz</span><span className="blitz-s">Mix topics from any modules, or pick just one</span></span><span className="blitz-go" aria-hidden="true"><Icon name="back" size={20} /></span></Link>}
    {list.length > 0 && <LibrarySearch items={items} />}
    {list.length > 0 && <section className="card flex items-center gap-4" aria-label={`Overall progress ${overall} percent`}><div className="min-w-0 flex-1"><div className="font-black">Your progress</div><div className="text-xs font-semibold text-muted">{allD} of {allT} slides, textbooks and videos done across your modules</div><div className="mt-2 h-3 rounded-full bg-line overflow-hidden"><div className="h-full rounded-full" style={{ width: `${overall}%`, background: "var(--color-ok)" }} /></div></div><div className="text-2xl font-black tabular-nums">{overall}%</div></section>}
    {list.length === 0 && <p className="card text-center font-bold text-muted">Enrol in a course to see its library.</p>}
    {list.length > 0 && <LibraryModules groups={groups} recent={recent} />}
  </>);
}
