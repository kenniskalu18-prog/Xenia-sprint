import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";

export const metadata = { title: "Library" };
export default async function LibraryHome() {
  const { sb } = await requireUser();
  const [{ data: mods }, { data: lessons }] = await Promise.all([sb.from("modules").select("id,code,title"), sb.from("lessons").select("module_id").eq("status", "published")]);
  const count = new Map<string, number>(); for (const l of lessons ?? []) count.set(l.module_id as string, (count.get(l.module_id as string) ?? 0) + 1);
  const list = (mods ?? []).filter((m) => (count.get(m.id as string) ?? 0) > 0 && /^ANA/i.test(m.code as string)).sort((a, b) => String(a.code).localeCompare(String(b.code)));
  return (<>
    <header><h1 className="text-2xl font-black">Library</h1><p className="text-sm font-semibold text-muted">Pick a module. Each one has its own slides, textbooks and videos.</p></header>
    <ul className="grid gap-3 sm:grid-cols-2">{list.map((m) => <li key={m.id as string}><Link href={`/library/${encodeURIComponent(m.code as string)}`} className="lib-card items-center"><span className="lib-mod"><Icon name="library" size={26} /></span><span className="min-w-0"><span className="block font-black">{m.code}</span><span className="block text-xs font-semibold text-muted">{m.title}</span></span></Link></li>)}</ul>
  </>);
}
