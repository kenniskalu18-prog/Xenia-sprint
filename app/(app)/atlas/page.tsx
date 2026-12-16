import Link from "next/link";
import { requireUser } from "@/lib/session";
import { AtlasViewer, type PartInfo } from "@/components/AtlasViewer";

export const metadata = { title: "Atlas" };

export default async function AtlasPage() {
  const { sb } = await requireUser();
  const { data } = await sb.from("questions").select("parts").is("model3d", null).neq("parts", "{}");
  const count = new Map<string, number>();
  for (const r of data ?? []) for (const p of (r.parts as string[]) ?? []) count.set(p, (count.get(p) ?? 0) + 1);
  const parts: PartInfo[] = [...count.entries()].map(([key, n]) => ({ key, n })).sort((a, b) => a.key.localeCompare(b.key));
  return (<div className="space-y-5">
    <header><h1 className="text-3xl">Atlas</h1><p className="text-muted font-bold">Explore the body in 3D. Tap a structure to see its name, then quiz yourself on it.</p></header>
    <AtlasViewer parts={parts} />
    <section aria-labelledby="qp" className="space-y-3">
      <h2 id="qp" className="text-xl">Quiz by part</h2>
      {parts.length === 0 ? <p className="text-muted font-bold">Part quizzes appear here as questions are published.</p>
        : <div className="flex flex-wrap gap-2">{parts.map((p) => <Link key={p.key} href={`/atlas/quiz?part=${p.key}`} className="pill !px-4 !py-2 font-black capitalize">{p.key.replace(/-/g, " ")} <span className="text-muted">{p.n}</span></Link>)}</div>}
      <p className="text-xs text-muted font-semibold">Each part quiz draws only on questions about that structure, including clinical and landmark questions. More parts are added as the notes are rebuilt.</p>
    </section>
  </div>);
}
