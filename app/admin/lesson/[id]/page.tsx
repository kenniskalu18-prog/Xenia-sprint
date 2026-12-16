import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { AForm, F, StatusButtons } from "@/components/AdminForm";
import { Md } from "@/components/ui";
import { updateLesson, createQuestion, deleteQuestion, setStatus } from "../../actions";

export default async function EditLesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, isAdmin } = await requireUser();
  const { data: l } = await sb.from("lessons").select("*").eq("id", id).maybeSingle();
  if (!l) notFound();
  const [{ data: qs }, { data: siblings }, { data: reviews }] = await Promise.all([
    sb.from("questions").select("id,stem,status,topic,difficulty,question_options(id,text,position),question_answers(correct_option_id,explanation)").eq("lesson_id", id).order("position"),
    sb.from("lessons").select("id,title").eq("module_id", l.module_id).neq("id", id),
    sb.from("content_reviews").select("decision,comment,created_at").eq("item_id", id).order("created_at", { ascending: false }).limit(5)]);
  return (<>
    <Link href="/admin/content" className="text-sm underline">← Content</Link>
    <h1 className="text-2xl font-black">{l.title}</h1>
    <div className="card space-y-2"><StatusButtons action={setStatus} table="lessons" id={l.id} status={l.status} isAdmin={isAdmin} />
      {l.reviewed_at && <p className="text-xs text-muted">Last reviewed {new Date(l.reviewed_at).toLocaleString("en-GB")}</p>}
      {reviews?.map((r, i) => <p key={i} className="text-xs text-muted">{r.decision}: {r.comment || "(no comment)"} · {new Date(r.created_at).toLocaleDateString("en-GB")}</p>)}
      {!isAdmin && ["approved", "published"].includes(l.status) && <p className="text-sm text-bad">Approved/published content is locked for editors.</p>}</div>
    <section className="card"><h2 className="font-black mb-2">Lesson</h2>
      <AForm action={updateLesson}><input type="hidden" name="id" value={l.id} />
        <F label="Title" name="title" defaultValue={l.title} required /><div><label className="label" htmlFor="body">Body (markdown: ## headings, - bullets, **bold**, &gt; callouts)</label>
          <textarea id="body" name="body" rows={10} defaultValue={l.body} className="input font-mono text-sm" /></div>
        <div><label className="label" htmlFor="objectives">Learning objectives (one per line)</label><textarea id="objectives" name="objectives" rows={3} defaultValue={(l.objectives ?? []).join("\n")} className="input" /></div>
        <F label="Source / reference" name="source_ref" defaultValue={l.source_ref} placeholder="Textbook, edition, page, or lecturer" />
        <div className="grid grid-cols-2 gap-3"><F label="Order" name="position" type="number" defaultValue={l.position} />
          <div><label className="label" htmlFor="prerequisite">Prerequisite lesson</label><select id="prerequisite" name="prerequisite" defaultValue={l.prerequisite_lesson_id ?? ""} className="input"><option value="">None</option>{siblings?.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></div></div></AForm></section>
    <details className="card"><summary className="font-black cursor-pointer">Preview as student</summary><div className="mt-3"><Md text={l.body} /></div></details>
    <section className="card space-y-3"><h2 className="font-black">Questions ({qs?.length ?? 0})</h2>
      {qs?.map((q) => { const key = q.question_answers as unknown as { correct_option_id: string; explanation: string } | { correct_option_id: string; explanation: string }[] | null; const k = Array.isArray(key) ? key[0] : key;
        return (<div key={q.id} className="rounded-xl bg-paper p-3 space-y-2 text-sm"><div className="font-bold">{q.stem}</div>
          <ol className="list-[upper-alpha] pl-6">{[...q.question_options].sort((a, b) => a.position - b.position).map((o) => <li key={o.id} className={k?.correct_option_id === o.id ? "font-bold text-ok" : ""}>{o.text}{k?.correct_option_id === o.id ? " ✓" : ""}</li>)}</ol>
          <p className="text-muted">{k?.explanation}</p><StatusButtons action={setStatus} table="questions" id={q.id} status={q.status} isAdmin={isAdmin} />
          <form action={deleteQuestion}><input type="hidden" name="id" value={q.id} /><button className="underline text-bad text-xs" disabled={!isAdmin} title={isAdmin ? "" : "Only administrators can delete"}>Delete question</button></form></div>); })}
      <h3 className="font-black pt-2">Add MCQ</h3>
      <AForm action={createQuestion} submit="Add question"><input type="hidden" name="lesson_id" value={l.id} />
        <div><label className="label" htmlFor="stem">Question</label><textarea id="stem" name="stem" required rows={2} className="input" /></div>
        <div className="grid sm:grid-cols-2 gap-3">{["a", "b", "c", "d"].map((k, i) => <F key={k} label={`Option ${k.toUpperCase()}${i < 2 ? "" : " (optional)"}`} name={`opt_${k}`} required={i < 2} />)}</div>
        <div className="grid sm:grid-cols-3 gap-3"><div><label className="label" htmlFor="correct">Correct option</label><select id="correct" name="correct" className="input"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div>
          <F label="Topic tag" name="topic" /><div><label className="label" htmlFor="difficulty">Difficulty</label><select id="difficulty" name="difficulty" defaultValue="2" className="input"><option value="1">Easy</option><option value="2">Medium</option><option value="3">Hard</option></select></div></div>
        <div><label className="label" htmlFor="explanation">Explanation (shown after answering)</label><textarea id="explanation" name="explanation" required rows={2} className="input" /></div>
        <F label="Source / reference" name="source_ref" /></AForm></section>
  </>);
}
