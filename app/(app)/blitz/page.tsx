import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";
import { BlitzBuilder, type BlitzLesson } from "@/components/BlitzBuilder";

export const metadata = { title: "Blitz" };

/** Blitz across modules: tick topics from one module, several, or all of them. */
export default async function BlitzAll() {
  const { sb } = await requireUser();
  const [{ data: mods }, { data: ls }, { data: cs }] = await Promise.all([
    sb.from("modules").select("id,code,title,position,course:courses(position)").order("position"),
    sb.from("lessons").select("id,title,position,module_id").eq("status", "published").order("position"),
    sb.rpc("blitz_counts_all"),
  ]);
  const cm = new Map((cs as { lesson_id: string; easy: number; medium: number; hard: number; diagrams: number; clinical: number; total: number }[] | null ?? []).map((c) => [c.lesson_id, c]));
  const lessons: BlitzLesson[] = [];
  for (const m of mods ?? []) {
    for (const l of (ls ?? []).filter((x) => x.module_id === m.id)) {
      const c = cm.get(l.id);
      if (!c || c.total <= 0) continue;
      lessons.push({ id: l.id, title: l.title, position: l.position, group: m.code, groupTitle: m.title, kind: (/^Clinical Level/i.test(l.title) ? "clinical" : /^Final Boss/i.test(l.title) ? "boss" : "lesson") as BlitzLesson["kind"], easy: c.easy, medium: c.medium, hard: c.hard, diagrams: c.diagrams, clinical: c.clinical, total: c.total });
    }
  }
  return (<div className="space-y-5">
    <Link href="/learn" className="text-sm font-black text-info">‹ Back to Learn</Link>
    <header className="bz-hero">
      <span className="bz-hero-ic" aria-hidden><Icon name="bolt" size={30} /></span>
      <div><div className="bz-kicker">All modules</div><h1 className="text-3xl">Blitz</h1><p>Mix topics from any modules you like, or take just one. Practice only: no hearts lost and no XP.</p></div>
    </header>
    <BlitzBuilder code="all" title="Blitz" lessons={lessons} />
  </div>);
}
