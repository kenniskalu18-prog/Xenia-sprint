import Link from "next/link";
import { requireUser } from "@/lib/session";
import { StatusButtons } from "@/components/AdminForm";
import { setStatus } from "../actions";

export const metadata = { title: "Review queue" };
export default async function Review() {
  const { sb, isAdmin } = await requireUser();
  const [{ data: lessons }, { data: questions }] = await Promise.all([
    sb.from("lessons").select("id,title").eq("status", "in_review"), sb.from("questions").select("id,stem,lesson_id").eq("status", "in_review")]);
  return (<>
    <h1 className="text-2xl font-black">Review queue</h1>
    {!isAdmin && <p className="text-sm text-muted">Only administrators can approve. You can see what is waiting.</p>}
    <section className="card space-y-3"><h2 className="font-black">Lessons</h2>
      {lessons?.map((l) => <div key={l.id} className="space-y-1"><Link className="font-bold underline" href={`/admin/lesson/${l.id}`}>{l.title}</Link><StatusButtons action={setStatus} table="lessons" id={l.id} status="in_review" isAdmin={isAdmin} /></div>)}
      {!lessons?.length && <p className="text-sm text-muted">Nothing waiting.</p>}</section>
    <section className="card space-y-3"><h2 className="font-black">Questions</h2>
      {questions?.map((q) => <div key={q.id} className="space-y-1"><Link className="font-bold underline" href={`/admin/lesson/${q.lesson_id}`}>{q.stem}</Link><StatusButtons action={setStatus} table="questions" id={q.id} status="in_review" isAdmin={isAdmin} /></div>)}
      {!questions?.length && <p className="text-sm text-muted">Nothing waiting.</p>}</section></>);
}
