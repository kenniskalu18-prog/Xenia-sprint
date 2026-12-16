import Link from "next/link";
import { requireUser } from "@/lib/session";
import { loadLearn, courseEmoji } from "@/lib/learn";
import { enrolAction } from "../actions";
import { ProgressBar } from "@/components/ui";
import { THEMES } from "@/lib/theme";

export const metadata = { title: "Subjects" };
export default async function Subjects() {
  const { sb, user } = await requireUser();
  const { courses } = await loadLearn(sb, user.id);
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div><h1 className="text-2xl">Subjects</h1><p className="text-sm text-muted">Pick what you study. Each subject has its own learning path.</p></div>
      <div className="space-y-3">
        {courses.map((c) => (
          <div key={c.id} className="card flex items-center gap-4">
            <span className="grid place-items-center size-16 rounded-2xl text-3xl shrink-0" style={{ background: `linear-gradient(135deg, ${(THEMES[c.slug] ?? THEMES.default).hi}, ${(THEMES[c.slug] ?? THEMES.default).t})`, boxShadow: `0 4px 0 ${(THEMES[c.slug] ?? THEMES.default).d}` }} aria-hidden>{courseEmoji(c.slug, c.title)}</span>
            <div className="flex-1 min-w-0 space-y-1.5">
              <h2 className="text-lg leading-tight">{c.title}</h2>
              <p className="text-xs text-muted line-clamp-2">{c.description}</p>
              {c.enrolled && <><ProgressBar value={c.done} max={c.total} label={`${c.title} progress`} /><div className="text-xs font-bold text-muted">{c.done}/{c.total} lessons</div></>}
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              {c.enrolled && <Link className="btn btn-gold !min-h-10 !px-4" href={`/learn?c=${c.slug}`}>Open</Link>}
              <form action={enrolAction}><input type="hidden" name="course" value={c.id} /><input type="hidden" name="op" value={c.enrolled ? "leave" : "join"} />
                <button className={`btn !min-h-10 !px-4 w-full ${c.enrolled ? "" : "btn-gold"}`}>{c.enrolled ? "Leave" : "Enrol"}</button></form>
            </div>
          </div>))}
        {!courses.length && <div className="card">No courses are published yet.</div>}
      </div>
    </div>);
}
