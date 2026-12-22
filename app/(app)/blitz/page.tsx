import Link from "next/link";
import { requireUser } from "@/lib/session";
import { OwnTextLinks } from "@/components/OwnTextLinks";
import { BlitzBuilder, type BlitzLesson } from "@/components/BlitzBuilder";

export const metadata = { title: "Blitz" };

/** Blitz across modules: tick topics from one module, several, or all of them. */
export default async function BlitzAll({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const exam = (await searchParams).mode === "exam";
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
  if (exam) {
    const by = new Map<string, { code: string; title: string; ids: string[] }>(); // one entry per course
    for (const l of lessons) { const g = by.get(l.group ?? "") ?? { code: l.group ?? "", title: l.groupTitle ?? l.group ?? "", ids: [] as string[] }; g.ids.push(l.id); by.set(l.group ?? "", g); }
    const list = [...by.values()].filter((g) => g.ids.length >= 2);
    return (<div className="themed space-y-5">
      <Link href="/library?tab=quiz" className="text-sm font-black text-info">‹ Back</Link>
      <header><h1 className="text-2xl font-black">Exam mode</h1><p className="text-sm font-semibold text-muted">Pick a course and the exam starts straight away. The questions, the number and the topics are chosen for you. Every question is timed, and nothing is explained until you finish.</p></header>
      <ul className="space-y-2.5">{list.map((g) => (<li key={g.code}><Link href={`/blitz/all/play?l=${g.ids.slice(0, 80).join(",")}&lv=mixed&ty=all&n=30&o=random&st=all&s=40&x=1`} className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-line bg-paper p-3.5 active:translate-y-px"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#FFC800] text-sm font-black text-black">{g.code.split(" ")[0]}</span><span className="min-w-0 flex-1"><span className="block truncate font-black">{g.title}</span><span className="block text-xs font-semibold text-muted">{g.code}, 30 questions, 40 seconds each</span></span><span className="text-xl font-black text-info" aria-hidden>›</span></Link></li>))}</ul>
    </div>);
  }
  return (<div className="themed space-y-5">
    <Link href="/learn" className="text-sm font-black text-info">‹ Back to Learn</Link>
    <header><h1 className="text-2xl font-black">{exam ? "Exam mode" : "Practice mode"}</h1>{exam && <p className="text-sm font-semibold text-muted">Every question is timed and answers are not explained until you finish. Pick your topics, how many questions and the time for each.</p>}</header>
    <OwnTextLinks />
    <BlitzBuilder code="all" title={exam ? "Exam" : "Blitz"} lessons={lessons} exam={exam} />
  </div>);
}
