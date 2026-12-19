import Link from "next/link";
import { JoinClass } from "@/components/JoinClass";
import { CreateClass } from "@/components/CreateClass";
import { ClassLogo } from "@/components/ClassManager";
import { SwitchClass } from "@/components/SwitchClass";
import { requireUser } from "@/lib/session";

const Fold = ({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) => (
  <details className="xpdrop rounded-2xl border-2 border-line px-4 py-3">
    <summary><span className="min-w-0 flex-1"><span className="block font-black">{title}</span><span className="block text-xs font-semibold text-muted">{hint}</span></span><span className="xp-chev" aria-hidden /></summary>
    <div className="pt-3">{children}</div>
  </details>);

type Mine = { id: string; name: string; members: number; pending: number; owner: boolean; active: boolean };
type Info = { id: string; name: string; avatar: string | null; is_admin: boolean };

/** The learner's classes: the one on their leaderboard now, the others they run, and ways to add one. */
export async function ClassFolds({ inClass, owns }: { inClass: boolean; owns: boolean }) {
  const { sb, profile } = await requireUser();
  let info = null as Info | null;
  if (inClass && profile.cohort_id) { const { data } = await sb.rpc("class_detail", { p_cohort: profile.cohort_id }); info = (data as Info) ?? null; }
  const { data: mc } = await sb.rpc("my_classes");
  const mine = ((mc ?? []) as Mine[]).filter((c) => c.id !== profile.cohort_id);
  void owns;
  return (<section className="space-y-3" aria-label="My classes">
    <h2 className="text-lg font-black">My classes</h2>
    <ul className="space-y-2">
      {inClass && <li><Link href="/class" className="flex items-center gap-3 rounded-2xl border-2 px-3 py-3" style={{ borderColor: "color-mix(in srgb, var(--color-info) 50%, transparent)", background: "color-mix(in srgb, var(--color-info) 10%, transparent)" }}>
        {info && <ClassLogo avatar={info.avatar} name={info.name} size={48} />}
        <span className="min-w-0 flex-1"><span className="block font-black truncate">{info?.name ?? "My class"}</span><span className="block text-xs font-bold text-muted">{owns || info?.is_admin ? "Active. Tap to manage" : "Active. Tap to open"}</span></span>
        <span className="rounded-full px-2.5 py-1 text-[11px] font-black text-white" style={{ background: "var(--color-info)" }}>ACTIVE</span></Link></li>}
      {mine.map((c) => <li key={c.id} className="flex items-center gap-3 rounded-2xl border-2 border-line px-3 py-3">
        <ClassLogo avatar={null} name={c.name} size={48} />
        <span className="min-w-0 flex-1"><span className="block font-black truncate">{c.name}</span><span className="block text-xs font-bold text-muted">{c.members} member{c.members === 1 ? "" : "s"}{c.owner ? ", you run it" : ""}{c.pending ? `, ${c.pending} waiting` : ""}</span></span>
        <SwitchClass id={c.id} /></li>)}
      {!inClass && mine.length === 0 && <li className="rounded-2xl border-2 border-dashed border-line px-4 py-5 text-center text-sm font-bold text-muted">You are not in a class yet.</li>}
    </ul>
    <Fold title={inClass ? "Join another class" : "Join a class"} hint="Enter a class code"><JoinClass bare switching={inClass} /></Fold>
    <Fold title="Create a class" hint="Start one for your own group"><CreateClass bare /></Fold>
  </section>);
}
