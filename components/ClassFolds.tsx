import Link from "next/link";
import { JoinClass } from "@/components/JoinClass";
import { CreateClass } from "@/components/CreateClass";
import { ClassLogo } from "@/components/ClassManager";
import { requireUser } from "@/lib/session";

const Fold = ({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) => (
  <details className="card xpdrop">
    <summary><span className="text-lg font-black">{title}</span>{sub && <span className="xp-count">{sub}</span>}<span className="xp-chev" aria-hidden /></summary>
    <div className="pt-3">{children}</div>
  </details>);

/** Class actions tucked into drop-downs so the page stays calm. */
export async function ClassFolds({ inClass, owns }: { inClass: boolean; owns: boolean }) {
  type Info = { name: string; avatar: string | null; is_admin: boolean };
  let info = null as Info | null;
  if (inClass) { const { sb, profile } = await requireUser(); if (profile.cohort_id) { const { data } = await sb.rpc("class_detail", { p_cohort: profile.cohort_id }); info = (data as Info) ?? null; } }
  return (<div className="space-y-2">
    {inClass && <Link href="/class" className="card flex items-center gap-3 font-black">{info && <ClassLogo avatar={info.avatar} name={info.name} size={48} />}<span className="min-w-0 flex-1"><span className="block text-lg leading-tight">{owns || info?.is_admin ? "Manage my class" : "My class"}</span>{info && <span className="block truncate text-sm font-semibold text-muted">{info.name}</span>}</span><span className="text-info">Open →</span></Link>}
    <Fold title={inClass ? "Join another class" : "Join a class"}><JoinClass bare switching={inClass} /></Fold>
    <Fold title="Create your own class"><CreateClass bare /></Fold>
  </div>);
}
