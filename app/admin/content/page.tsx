import Link from "next/link";
import { requireUser } from "@/lib/session";
import { AForm, F, StatusButtons, ActionButton } from "@/components/AdminForm";
import { createCourse, createModule, createLesson, setStatus, publishModule, archiveSamples } from "../actions";

export const metadata = { title: "Content" };
export default async function Content() {
  const { sb, isAdmin } = await requireUser();
  const [{ data: courses }, { data: modules }, { data: lessons }] = await Promise.all([
    sb.from("courses").select("*").order("position"), sb.from("modules").select("*").order("position"), sb.from("lessons").select("id,title,status,module_id,position,is_sample").order("position")]);
  return (<>
    <h1 className="text-2xl font-black">Courses, modules and lessons</h1>
    <p className="text-sm text-muted">Workflow: Draft → In review → Approved → Published → Archived. Editors draft and submit; admins approve and publish. Only published content reaches students.</p>
    {isAdmin && <ActionButton action={archiveSamples} label="Archive all [SAMPLE] content" confirm="Hide all sample lessons and questions from students?" />}
    {courses?.map((c) => (
      <section key={c.id} className="card space-y-3" style={{ borderLeft: `6px solid ${c.color}` }}>
        <div className="flex flex-wrap justify-between gap-2"><h2 className="font-black text-lg">{c.title} <span className="text-xs text-muted">/{c.slug}</span></h2></div>
        <StatusButtons action={setStatus} table="courses" id={c.id} status={c.status} isAdmin={isAdmin} />
        {modules?.filter((m) => m.course_id === c.id).map((m) => (
          <div key={m.id} className="rounded-xl bg-paper p-3 space-y-2">
            <div className="font-bold">{m.code ? `${m.code} · ` : ""}{m.title} <span className="chip">semester {m.semester}</span></div>
            {isAdmin && m.status !== "published" || isAdmin && lessons?.some((l) => l.module_id === m.id && l.status !== "published") ? <ActionButton action={publishModule} id={m.id} label="Publish whole module (course, lessons, questions)" confirm="Publish this module and all its lessons and questions to students? Make sure it has been reviewed." /> : null}
            <StatusButtons action={setStatus} table="modules" id={m.id} status={m.status} isAdmin={isAdmin} />
            <ul className="divide-y divide-line text-sm">{lessons?.filter((l) => l.module_id === m.id).map((l) => (
              <li key={l.id} className="py-2 flex flex-wrap items-center justify-between gap-2"><span>{l.position}. {l.title} {l.is_sample && <span className="chip">sample</span>}</span>
                <span className="flex items-center gap-2"><span className="chip">{l.status.replace("_", " ")}</span><Link className="btn !min-h-9 !py-1" href={`/admin/lesson/${l.id}`}>Edit</Link></span></li>))}</ul>
            <AForm action={createLesson} submit="Add lesson" className="flex flex-wrap items-end gap-2"><input type="hidden" name="module_id" value={m.id} />
              <F label="New lesson title" name="title" required /><F label="Order" name="position" type="number" defaultValue={99} /></AForm>
          </div>))}
        <AForm action={createModule} submit="Add module" className="flex flex-wrap items-end gap-2"><input type="hidden" name="course_id" value={c.id} />
          <F label="New module title" name="title" required /><F label="Order" name="position" type="number" defaultValue={99} /></AForm>
      </section>))}
    <section className="card"><h2 className="font-black mb-2">New course</h2>
      <AForm action={createCourse} submit="Create course"><div className="grid sm:grid-cols-2 gap-3"><F label="Title" name="title" required /><F label="Slug" name="slug" placeholder="e.g. histology" /></div>
        <F label="Description" name="description" /><div className="grid grid-cols-2 gap-3"><F label="Accent colour" name="color" type="color" defaultValue="#D6AD18" /><F label="Order" name="position" type="number" defaultValue={9} /></div></AForm></section>
  </>);
}
