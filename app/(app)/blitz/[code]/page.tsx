import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Icon } from "@/components/Icons";
import { BlitzBuilder, type BlitzLesson } from "@/components/BlitzBuilder";
import { themeFor } from "@/lib/theme";

export const metadata = { title: "Blitz" };

export default async function BlitzPage({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code);
  const { sb } = await requireUser();
  const { data: mod } = await sb.from("modules").select("id,code,title,course:courses(slug)").eq("code", code).maybeSingle();
  if (!mod) notFound();
  const [{ data: ls }, { data: cs }] = await Promise.all([
    sb.from("lessons").select("id,title,position").eq("module_id", mod.id).eq("status", "published").order("position"),
    sb.rpc("blitz_counts", { p_module: code }),
  ]);
  const cm = new Map((cs as { lesson_id: string; easy: number; medium: number; hard: number; diagrams: number; clinical: number; total: number }[] | null ?? []).map((c) => [c.lesson_id, c]));
  const lessons: BlitzLesson[] = (ls ?? []).map((l) => {
    const c = cm.get(l.id);
    return { id: l.id, title: l.title, position: l.position, kind: (/^Clinical Level/i.test(l.title) ? "clinical" : /^Final Boss/i.test(l.title) ? "boss" : "lesson") as BlitzLesson["kind"], easy: c?.easy ?? 0, medium: c?.medium ?? 0, hard: c?.hard ?? 0, diagrams: c?.diagrams ?? 0, clinical: c?.clinical ?? 0, total: c?.total ?? 0 };
  }).filter((l) => l.total > 0);
  const course = (mod.course as unknown as { slug?: string } | null)?.slug;
  return (<div className="themed space-y-5" style={themeFor(course)}>
    <Link href={`/learn?c=${encodeURIComponent(course ?? "")}&m=${mod.id}`} className="text-sm font-black text-info">‹ Back to the map</Link>
    <header className="bz-hero">
      <span className="bz-hero-ic" aria-hidden><Icon name="bolt" size={30} /></span>
      <div><div className="bz-kicker">{mod.code}</div><h1 className="text-3xl">Blitz</h1><p>Build your own quiz from {mod.title}. Practice only: no hearts lost and no XP.</p></div>
    </header>
    <BlitzBuilder code={code} title={mod.title} lessons={lessons} />
  </div>);
}
