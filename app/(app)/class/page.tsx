import Link from "next/link";
import { requireUser } from "@/lib/session";
import { ClassManager, type Detail } from "@/components/ClassManager";

export const metadata = { title: "My class" };
export default async function MyClass() {
  const { sb, profile } = await requireUser();
  const details: Detail[] = [];
  if (profile.cohort_id) { const { data } = await sb.rpc("class_detail", { p_cohort: profile.cohort_id }); if (data) details.push(data as Detail); }
  return (<div className="max-w-xl mx-auto space-y-4">
    <header><Link href="/compete" className="text-sm font-black text-info">← Compete</Link></header>
    {details.length === 0 && <p className="card text-center font-bold text-muted">You are not in a class yet. Join or create one from the Compete tab.</p>}
    {details.map((d) => <ClassManager key={d.id} d={d} />)}
  </div>);
}
