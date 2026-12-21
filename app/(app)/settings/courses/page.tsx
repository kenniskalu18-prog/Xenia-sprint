import Link from "next/link";
import { requireUser } from "@/lib/session";
import { loadLearn } from "@/lib/learn";
import { subjectCover } from "@/lib/moduleArt";
import { enrolAction } from "../../actions";
import { Icon } from "@/components/Icons";
import { SemesterTabs } from "@/components/SemesterTabs";

export const metadata = { title: "Manage courses" };
export default async function ManageCourses() {
  const { sb, user } = await requireUser();
  const { courses } = await loadLearn(sb, user.id);
  const mine = courses.filter((c) => c.enrolled), other = courses.filter((c) => !c.enrolled);
  const row = (c: (typeof courses)[number], leave: boolean) => (
    <div key={c.id} className="flex items-center gap-3 px-4 py-3 border-t-2 border-line first:border-t-0">
      <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-line bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={subjectCover(c.slug)} alt="" className="size-full object-contain p-1" />
      </span>
      <div className="flex-1 min-w-0"><div className="font-black leading-tight">{c.title}</div>{leave && <div className="text-xs font-bold text-muted">{c.done} of {c.total} lessons</div>}</div>
      <form action={enrolAction}><input type="hidden" name="course" value={c.id} /><input type="hidden" name="op" value={leave ? "leave" : "join"} />
        <button className={`font-black uppercase tracking-wide text-sm ${leave ? "text-bad" : "text-info"}`}>{leave ? "Remove" : "Add"}</button></form>
    </div>);
  return (<div className="max-w-xl mx-auto space-y-6">
    <div className="flex items-center gap-3">
      <Link href="/settings" aria-label="Back to settings" className="grid place-items-center size-10 rounded-xl border-2 border-line text-muted hover:bg-snow"><Icon name="back" size={20} /></Link>
      <h1 className="text-2xl">Manage courses</h1>
    </div>
    <div className="set-card !p-0 overflow-hidden">{mine.length ? mine.map((c) => row(c, true)) : <p className="p-4 font-bold text-muted">You have not joined a course yet.</p>}</div>
    <section className="set-group"><h2 className="set-h">Add a course</h2>
      <SemesterTabs panels={[1, 2, 3].map((n) => {
        const list = other.filter((c) => c.modules.some((m) => m.semester === n) || (n === 1 && c.modules.length === 0));
        if (list.length) return <div className="set-card !p-0 overflow-hidden">{list.map((c) => row(c, false))}</div>;
        return n === 1 ? <div className="set-card"><p className="font-bold text-muted">You have added every first semester course.</p></div> : null;
      })} />
    </section>
    <p className="text-xs text-muted text-center">Removing a course hides it from your map. Your progress is kept if you add it back.</p>
  </div>);
}
