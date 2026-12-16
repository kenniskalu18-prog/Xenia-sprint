import Link from "next/link";
import { requireUser } from "@/lib/session";
import { loadLearn } from "@/lib/learn";
import { enrolAction } from "../actions";
import { ProgressBar } from "@/components/ui";

export const metadata = { title: "Learn" };
export default async function Learn() {
  const { sb, user } = await requireUser();
  const { courses } = await loadLearn(sb, user.id);
  return (<>
    <h1 className="text-2xl font-black">Learn</h1>
    <div className="grid gap-3">
      {courses.map((c) => (
        <div key={c.id} className="card space-y-2" style={{ borderLeft: `6px solid ${c.color}` }}>
          <div className="flex justify-between gap-2"><h2 className="font-black text-lg">{c.title}</h2>{c.enrolled && <span className="chip">Enrolled</span>}</div>
          <p className="text-sm text-muted">{c.description}</p>
          <ProgressBar value={c.done} max={c.total} label={`${c.title} progress`} />
          <div className="flex items-center justify-between gap-2"><span className="text-xs text-muted">{c.done}/{c.total} lessons</span>
            <div className="flex gap-2">
              {c.enrolled && <Link className="btn btn-gold" href={`/learn/${c.slug}`}>Open</Link>}
              <form action={enrolAction}><input type="hidden" name="course" value={c.id} /><input type="hidden" name="op" value={c.enrolled ? "leave" : "join"} />
                <button className="btn">{c.enrolled ? "Leave" : "Enrol"}</button></form></div></div>
        </div>))}
      {!courses.length && <div className="card">No courses are published yet.</div>}
    </div></>);
}
