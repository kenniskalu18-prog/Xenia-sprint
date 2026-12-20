import Link from "next/link";
import { requireUser } from "@/lib/session";
import { BlitzBuilder, type BlitzLesson } from "@/components/BlitzBuilder";

export const metadata = { title: "Blitz" };

/** Blitz across modules: tick topics from one module, several, or all of them. */
export default async function BlitzAll() {
  const { sb } = await requireUser();
  const [{ data: mods }, { data: ls }, { data: cs }, { data: tc }] = await Promise.all([
    sb.from("modules").select("id,code,title,position,course:courses(position,slug)").order("position"),
    sb.from("lessons").select("id,title,position,module_id").eq("status", "published").order("position"),
    sb.rpc("blitz_counts_all"),
    sb.rpc("blitz_type_counts"),
  ]);
  const qtm = new Map<string, Record<string, number>>(); for (const r of (tc as { lesson_id: string; qtype: string; n: number }[] | null) ?? []) { const m = qtm.get(r.lesson_id) ?? {}; m[r.qtype] = r.n; qtm.set(r.lesson_id, m); }
  const cm = new Map((cs as { lesson_id: string; easy: number; medium: number; hard: number; diagrams: number; clinical: number; total: number; mcq: number; typing: number }[] | null ?? []).map((c) => [c.lesson_id, c]));
  const lessons: BlitzLesson[] = [];
  for (const m of mods ?? []) {
    for (const l of (ls ?? []).filter((x) => x.module_id === m.id)) {
      const c = cm.get(l.id);
      if (!c || c.total <= 0) continue;
      lessons.push({ id: l.id, title: l.title, position: l.position, group: m.code, slug: (m.course as unknown as { slug?: string } | null)?.slug, groupTitle: m.title, kind: (/^Clinical Level/i.test(l.title) ? "clinical" : /^Final Boss/i.test(l.title) ? "boss" : "lesson") as BlitzLesson["kind"], easy: c.easy, medium: c.medium, hard: c.hard, diagrams: c.diagrams, clinical: c.clinical, total: c.total, qt: qtm.get(l.id) });
    }
  }
  return (<div className="themed space-y-5">
    <Link href="/learn" className="text-sm font-black text-info">‹ Back to Learn</Link>
    <header><h1 className="text-2xl font-black">Blitz</h1><p className="text-sm font-semibold text-muted">Pick topics from any modules, then set up your quiz. Practice only: no hearts lost and no XP.</p></header>
    <Link href="/blitz/mine" className="flex items-center gap-3 rounded-2xl border-2 border-line px-4 py-3 font-black"><span className="flex-1">Quiz me on my own text or notes<span className="block text-xs font-bold text-muted">Paste text, get a Blitz and flashcards, and share them</span></span><span className="text-muted" aria-hidden>›</span></Link>
    <Link href="/blitz/links" className="flex items-center gap-3 rounded-2xl border-2 border-line px-4 py-3 font-black"><span className="flex-1">My shared links<span className="block text-xs font-bold text-muted">See who tried the Blitz you sent and how they did</span></span><span aria-hidden>›</span></Link>
    <BlitzBuilder code="all" title="Blitz" lessons={lessons} />
  </div>);
}
