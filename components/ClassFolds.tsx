import Link from "next/link";
import { JoinClass } from "@/components/JoinClass";
import { CreateClass } from "@/components/CreateClass";
import { LeaveClass } from "@/components/LeaveClass";

const Fold = ({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) => (
  <details className="card xpdrop">
    <summary><span className="text-lg font-black">{title}</span>{sub && <span className="xp-count">{sub}</span>}<span className="xp-chev" aria-hidden /></summary>
    <div className="pt-3">{children}</div>
  </details>);

/** Class actions tucked into drop-downs so the page stays calm. */
export function ClassFolds({ inClass, owns }: { inClass: boolean; owns: boolean }) {
  return (<div className="space-y-2">
    {owns && <Link href="/class" className="card flex items-center justify-between font-black"><span className="text-lg">Manage my class</span><span className="text-info">Open →</span></Link>}
    <Fold title={inClass ? "Join another class" : "Join a class"}><JoinClass bare switching={inClass} /></Fold>
    <Fold title="Create your own class"><CreateClass bare /></Fold>
    {inClass && <Fold title="Leave my class"><LeaveClass /></Fold>}
  </div>);
}
