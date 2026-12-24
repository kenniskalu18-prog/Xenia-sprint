import { Fragment } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { moduleCover } from "@/lib/moduleArt";
import { LessonPager } from "@/components/LessonPager";
import { AForm, F, StatusButtons, ActionButton } from "@/components/AdminForm";
import { PublishAll } from "@/components/PublishAll";
import { createCourse, createModule, createLesson, setStatus, publishModule, publishModuleDrafts, archiveSamples } from "../actions";

export const metadata = { title: "Content" };
type Tab = "live" | "drafts" | "archived";
const isSample = (t: string) => t.startsWith("[SAMPLE]");

export default async function Content({ searchParams }: { searchParams: Promise<{ tab?: string; c?: string; s?: string }> }) {
  const sp = await searchParams;
  const tab: Tab = sp.tab === "drafts" || sp.tab === "archived" ? sp.tab : "live";
  const { sb, isAdmin } = await requireUser();
  const [{ data: courses }, { data: modules }, { data: lessons }] = await Promise.all([
    sb.from("courses").select("*").order("position"),
    sb.from("modules").select("*").order("semester").order("position"),
    sb.from("lessons").select("id,title,status,module_id,position,is_sample").order("position")]);
  const mods = modules ?? [], ls = lessons ?? [];
  const bucket = (m: (typeof mods)[number]): Tab => (m.status === "archived" ? "archived" : m.status === "published" && ls.some((l) => l.module_id === m.id && l.status === "published") && !ls.some((l) => l.module_id === m.id && l.status !== "published" && l.status !== "archived") ? "live" : "drafts");
  const counts: Record<Tab, number> = { live: 0, drafts: 0, archived: 0 };
  mods.forEach((m) => counts[bucket(m)]++);
  const liveSamples = mods.filter((m) => isSample(m.title) && m.status !== "archived").length;
  const course = courses?.find((c) => c.slug === sp.c);
  const q = (t: Tab, c?: string) => `/admin/content?tab=${t}${c ? `&c=${c}` : ""}`;
  const term = (sp.s ?? "").trim().toLowerCase().slice(0, 60);
  const hit = (m: (typeof mods)[number]) => !term || `${m.code} ${m.title}`.toLowerCase().includes(term) || ls.some((l) => l.module_id === m.id && l.title.toLowerCase().includes(term));
  const cIdx = (id: string) => { const i = (courses ?? []).findIndex((c) => c.id === id); return i < 0 ? 99 : i; };
  // One course at a time, in map order: all anatomy modules, then physiology, then biochemistry.
  const shown = mods.filter((m) => bucket(m) === tab && (!course || m.course_id === course.id) && hit(m))
    .sort((a, b) => cIdx(a.course_id) - cIdx(b.course_id) || (a.semester ?? 0) - (b.semester ?? 0) || (a.position ?? 0) - (b.position ?? 0) || (a.code ?? "").localeCompare(b.code ?? ""));
  const tabs: [Tab, string][] = [["live", "Published"], ["drafts", "Drafts & in review"], ["archived", "Archived"]];

  return (<>
    <h1 className="text-2xl font-black">Content</h1>
    <Link href="/admin/levels" className="card flex items-center justify-between gap-3"><span className="font-black">Levels: 200 Level medicine, JUPEB and new ones</span><span className="adm-btn">Open</span></Link>
    {liveSamples > 0 && isAdmin && (
      <div className="card space-y-2" style={{ borderColor: "var(--color-gold)" }}>
        <p className="font-bold">{liveSamples} old [SAMPLE] module{liveSamples > 1 ? "s are" : " is"} still visible to students.</p>
        <ActionButton action={archiveSamples} label="Remove all samples" confirm="Remove all [SAMPLE] modules, lessons and questions from students and from this list?" />
      </div>)}

    <div className="admin-tabs" role="tablist">
      {tabs.map(([t, l]) => <Link key={t} role="tab" aria-selected={t === tab} href={q(t, sp.c)} className={t === tab ? "on" : ""}>{l} <span className="text-muted">{counts[t]}</span></Link>)}
    </div>
    <div className="flex gap-2 overflow-x-auto text-sm">
      <Link href={q(tab)} className={`chip ${!course ? "!bg-gold !text-ink" : ""}`}>All subjects</Link>
      {courses?.map((c) => <Link key={c.id} href={q(tab, c.slug)} className={`chip ${course?.id === c.id ? "!bg-gold !text-ink" : ""}`}>{c.title}</Link>)}
    </div>
    <form action="/admin/content" method="get" className="flex gap-2" role="search">
      <input type="hidden" name="tab" value={tab} />{sp.c && <input type="hidden" name="c" value={sp.c} />}
      <input type="search" name="s" defaultValue={sp.s ?? ""} placeholder="Search a module or lesson" aria-label="Search modules and lessons" className="min-w-0 flex-1 rounded-xl border-2 border-line bg-paper px-3 py-2 text-sm font-bold text-ink placeholder:text-muted" />
      <button type="submit" className="adm-btn">Search</button>
      {term && <Link href={q(tab, sp.c)} className="adm-btn">Clear</Link>}
    </form>
    <p className="text-sm text-muted">
      {tab === "live" && "Students can see these modules."}
      {tab === "drafts" && "Not visible to students yet. Open a module, check the lessons, then publish it."}
      {tab === "archived" && "Hidden from students. Restore a module to bring it back to drafts."}
    </p>

    {isAdmin && tab === "live" && <PublishAll />}

    {shown.length === 0 && <div className="card text-muted">Nothing here.</div>}
    {shown.map((m, mi) => {
      const c = courses?.find((x) => x.id === m.course_id);
      const mls = ls.filter((l) => l.module_id === m.id);
      const pub = mls.filter((l) => l.status === "published").length;
      const first = mi === 0 || shown[mi - 1].course_id !== m.course_id;
      return (
        <Fragment key={m.id}>
        {first && <h2 className="text-sm font-black uppercase tracking-widest pt-2" style={{ color: c?.color ?? "var(--color-muted)" }}>{c?.title} · {shown.filter((x) => x.course_id === m.course_id).length}</h2>}
        <details open={!!term || undefined} className="card adm-mod" style={{ borderLeft: `6px solid ${c?.color ?? "#D6AD18"}` }}>
          <summary className="adm-sum">
            <span className="adm-title" style={{ display: "flex", alignItems: "center", gap: 10 }}><span className="adm-cover" style={{ width: 64, height: 44, flex: "0 0 auto", borderRadius: 10, overflow: "hidden", display: "block" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={moduleCover(m.code ?? "", c?.slug ?? "")} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /></span><span><b>{m.code}</b>{m.code ? " · " : ""}{m.title}</span></span>
            <span className="adm-meta"><span>{c?.title}</span><span>Sem {m.semester}</span><span>{mls.length === 0 ? "No content yet" : `${pub}/${mls.length} lessons live`}</span></span>
          </summary>
          <div className="adm-body">
            <div className="adm-bar">
              {isAdmin && tab === "drafts" && <ActionButton action={publishModule} id={m.id} label="Publish module" confirm="Publish this module with all its lessons and questions to students? Make sure it has been reviewed." />}
              {isAdmin && tab === "live" && <ActionButton action={publishModuleDrafts} id={m.id} label="Publish draft questions" confirm="Publish every draft question in this module's live lessons? Questions without two options and an answer are skipped." />}
            </div>
            <StatusButtons action={setStatus} table="modules" id={m.id} status={m.status} isAdmin={isAdmin} compact />
            <LessonPager lessons={mls.map((l) => ({ id: l.id, title: l.title, status: l.status, position: l.position }))} initialQuery={term && !`${m.code} ${m.title}`.toLowerCase().includes(term) ? term : ""} />
            <details className="adm-add"><summary>Add a lesson</summary>
              <AForm action={createLesson} submit="Add lesson" className="mt-2 flex flex-wrap items-end gap-2"><input type="hidden" name="module_id" value={m.id} />
                <F label="Lesson title" name="title" required /><F label="Order" name="position" type="number" defaultValue={99} /></AForm></details>
          </div>
        </details></Fragment>);
    })}

    <details className="card"><summary className="cursor-pointer font-black">+ Add a module or course</summary>
      <div className="mt-3 space-y-4">
        {courses?.map((c) => (
          <AForm key={c.id} action={createModule} submit={`Add module to ${c.title}`} className="flex flex-wrap items-end gap-2"><input type="hidden" name="course_id" value={c.id} />
            <F label={`New ${c.title} module`} name="title" required /><F label="Order" name="position" type="number" defaultValue={99} /></AForm>))}
        <AForm action={createCourse} submit="Create course"><div className="grid sm:grid-cols-2 gap-3"><F label="Course title" name="title" required /><F label="Slug" name="slug" placeholder="e.g. histology" /></div>
          <F label="Description" name="description" /><div className="grid grid-cols-2 gap-3"><F label="Accent colour" name="color" type="color" defaultValue="#D6AD18" /><F label="Order" name="position" type="number" defaultValue={9} /></div></AForm>
      </div>
    </details>
  </>);
}
