import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ClassManager, type Detail } from "@/components/ClassManager";

export const metadata = { title: "My class" };
export default async function MyClass() {
  const { sb } = await requireUser();
  const { data: mc } = await sb.rpc("my_classes");
  const list = (Array.isArray(mc) ? mc : []) as { id: string; name: string }[];
  const details = await Promise.all(list.map(async (c) => { const { data } = await sb.rpc("class_detail", { p_cohort: c.id }); return data as Detail; }));
  return (<div className="max-w-xl mx-auto space-y-4">
    <header><Link href="/compete" className="text-sm font-black text-info">← Compete</Link><h1 className="text-2xl font-black">Manage my class</h1><p className="text-sm font-semibold text-muted">Only you, as the owner, see this page. It covers your own class only.</p></header>
    {details.length === 0 && <p className="card text-center font-bold text-muted">You do not own a class yet. Create one from the Compete tab.</p>}
    {details.map((d) => <ClassManager key={d.id} d={d} />)}
  </div>);
}
