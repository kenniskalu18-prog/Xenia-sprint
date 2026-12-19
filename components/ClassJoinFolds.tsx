import { JoinClass } from "@/components/JoinClass";
import { CreateClass } from "@/components/CreateClass";

const Fold = ({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) => (
  <details className="xpdrop rounded-2xl border-2 border-line px-4 py-3">
    <summary><span className="min-w-0 flex-1"><span className="block font-black">{title}</span><span className="block text-xs font-semibold text-muted">{hint}</span></span><span className="xp-chev" aria-hidden /></summary>
    <div className="pt-3">{children}</div>
  </details>);

export function ClassJoinFolds() {
  return (<div className="space-y-2">
    <Fold title="Join another class" hint="Enter a class code"><JoinClass bare switching /></Fold>
    <Fold title="Create a class" hint="Start one for your own group"><CreateClass bare /></Fold>
  </div>);
}
