import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ClassManager, type Detail } from "@/components/ClassManager";

export const metadata = { title: "My class" };
export const dynamic = "force-dynamic";
export default async function MyClass({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const { sb, profile } = await requireUser();
  const details: Detail[] = [];
  const id = c || profile.cohort_id;
  if (id) { const { data } = await sb.rpc("class_detail", { p_cohort: id }); if (data) details.push(data as Detail); }
  return (<div className="max-w-xl mx-auto space-y-4">
    <header><Link href="/compete/class" className="text-sm font-black text-info">← My class</Link></header>
    {details.length === 0 && <p className="card text-center font-bold text-muted">You are not in a class yet. Join or create one from the Compete tab.</p>}
    {details.map((d) => <ClassManager key={d.id} d={d} />)}
  </div>);
}
