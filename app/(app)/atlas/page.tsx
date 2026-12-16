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
    <h1 className="text-3xl">Atlas</h1>
    <AtlasViewer parts={parts} />
    {parts.length > 0 && <section aria-labelledby="qp" className="space-y-3">
      <h2 id="qp" className="text-xl">Quiz by part</h2>
      <div className="atlas-parts">{parts.map((p) => <Link key={p.key} href={`/atlas/quiz?part=${p.key}`} className="atlas-part">{p.key.replace(/-/g, " ")} <span>{p.n}</span></Link>)}</div>
    </section>}
  </div>);
}
