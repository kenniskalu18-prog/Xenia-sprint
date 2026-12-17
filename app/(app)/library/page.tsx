import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";

export const metadata = { title: "Library" };
export default async function LibraryHome() {
  const { sb, user, isStaff } = await requireUser();
  const [{ data: courses }, { data: mods }, { data: enr }, { data: lessons }] = await Promise.all([
    sb.from("courses").select("id,slug,title,description,position").order("position"),
    sb.from("modules").select("id,course_id,code,title,position").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
    sb.from("lessons").select("module_id").eq("status", "published"),
  ]);
  const mine = new Set((enr ?? []).map((e) => e.course_id as string));
  const has = new Set((lessons ?? []).map((l) => l.module_id as string));
  const list = (courses ?? []).filter((c) => isStaff || mine.has(c.id as string));
  return (<>
    <header><h1 className="text-2xl font-black">Library</h1><p className="text-sm font-semibold text-muted">Choose a course, then a module. Each module has its own slides, textbooks and videos.</p></header>
    {list.length === 0 && <p className="card text-center font-bold text-muted">Enrol in a course to see its library.</p>}
    {list.map((c) => {
      const ms = (mods ?? []).filter((m) => m.course_id === c.id && has.has(m.id as string));
      return (<section key={c.id as string} className="space-y-2">
        <h2 className="text-lg font-black">{c.title}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">{ms.map((m) => <li key={m.id as string}><Link href={`/library/${encodeURIComponent(m.code as string)}`} className="lib-card items-center"><span className="lib-mod"><Icon name="library" size={26} /></span><span className="min-w-0"><span className="block font-black">{m.code}</span><span className="block text-xs font-semibold text-muted truncate">{m.title}</span></span></Link></li>)}</ul>
      </section>);
    })}
  </>);
}
