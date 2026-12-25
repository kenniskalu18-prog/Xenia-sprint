import { PlayMusic } from "@/components/PlayMusic";
import { requireUser } from "@/lib/session";
import { AtlasViewer, type PartInfo } from "@/components/AtlasViewer";
import { AtlasQuizBuilder, type Topic, type Mod } from "@/components/AtlasQuizBuilder";

export const metadata = { title: "Atlas" };

export default async function AtlasPage() {
  const { sb } = await requireUser();
  const [{ data }, { data: tp }, { data: counts }, { data: mods }] = await Promise.all([
    sb.rpc("atlas_part_counts"),
    sb.from("quiz_topics").select("id,module_id,region,name,position").order("position"),
    sb.rpc("quiz_topic_counts"),
    sb.from("modules").select("id,code,title,position").like("code", "ANA%").order("position"),
  ]);
  let rows = (data as { key: string; n: number }[] | null) ?? [];
  if (!rows.length) {   // the hourly count has not been built yet: count once the slow way
    const { data: qs } = await sb.from("questions").select("parts").is("model3d", null).neq("parts", "{}");
    const count = new Map<string, number>();
    for (const r of qs ?? []) for (const p of (r.parts as string[]) ?? []) count.set(p, (count.get(p) ?? 0) + 1);
    rows = [...count.entries()].map(([key, n]) => ({ key, n }));
  }
  const parts: PartInfo[] = rows.map((r) => ({ key: r.key, n: r.n })).sort((a, b) => a.key.localeCompare(b.key));
  const cm = new Map((counts as { topic_id: string; easy: number; medium: number; hard: number; diagrams: number; clinical: number; total: number }[] | null ?? []).map((c) => [c.topic_id, c]));
  const topics: Topic[] = (tp ?? []).map((t) => { const c = cm.get(t.id); return { ...t, easy: c?.easy ?? 0, medium: c?.medium ?? 0, hard: c?.hard ?? 0, diagrams: c?.diagrams ?? 0, clinical: c?.clinical ?? 0, total: c?.total ?? 0 }; });
  const have = new Set(topics.map((t) => t.module_id));
  const modules: Mod[] = (mods ?? []).filter((m) => /^ANA 20[1-9][ab]?$/i.test(m.code) && !/ANA 20[35]/i.test(m.code)).map((m) => ({ id: m.id, code: m.code, title: m.title, ready: have.has(m.id) }));
  return (<div className="space-y-6">
    <div className="flex items-center justify-between gap-3"><h1 className="text-3xl">Atlas</h1><PlayMusic /></div>
    <AtlasViewer parts={parts} />
    <section aria-labelledby="qb" className="space-y-3">
      <h2 id="qb" className="text-2xl">Quiz yourself</h2>
      <AtlasQuizBuilder modules={modules} topics={topics} />
    </section>
  </div>);
}
