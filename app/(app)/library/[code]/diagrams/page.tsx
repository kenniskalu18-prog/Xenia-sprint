import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { DiagramDeck, type DiagramGroup } from "@/components/DiagramDeck";

export const metadata = { title: "Diagram cards" };

export default async function Diagrams({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code);
  const { sb } = await requireUser();
  const { data: mod } = await sb.from("modules").select("id,code,title").eq("code", code).maybeSingle();
  if (!mod) notFound();
  const { data: lessons } = await sb.from("lessons").select("id,title,position").eq("module_id", mod.id).eq("status", "published").order("position");
  const ids = (lessons ?? []).map((l) => l.id as string);
  const { data: cards } = await sb.from("diagram_cards").select("id,lesson_id,position,title,labeled,unlabeled").in("lesson_id", ids).order("position");
  const groups: DiagramGroup[] = [];
  for (const l of lessons ?? []) {
    const cs = (cards ?? []).filter((c) => c.lesson_id === l.id).map((c) => ({ id: c.id as string, title: c.title as string, labeled: c.labeled as string, unlabeled: c.unlabeled as string }));
    if (cs.length) groups.push({ lesson: l.title as string, cards: cs });
  }
  return (<>
    <header>
      <Link href={`/library/${encodeURIComponent(code)}`} className="text-sm font-black text-info">← {code} library</Link>
      <h1 className="text-2xl font-black">Diagram cards</h1>
      <p className="text-sm font-semibold text-muted">{mod.title}</p>
    </header>
    {groups.length ? <DiagramDeck groups={groups} /> : <p className="mt-6 text-sm font-bold text-muted">No diagram cards for this module yet.</p>}
  </>);
}
