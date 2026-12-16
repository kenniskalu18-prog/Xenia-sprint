import Link from "next/link";
import { requireUser } from "@/lib/session";
import { PartQuiz } from "./quiz";
import type { SecQ } from "@/components/Sections";

export default async function PartQuizPage({ searchParams }: { searchParams: Promise<{ part?: string }> }) {
  const { part } = await searchParams;
  const key = (part ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  const { sb } = await requireUser();
  const { data } = key ? await sb.from("questions").select("id,stem,image,kind,question_options(id,text,position)").contains("parts", [key]).is("model3d", null).limit(60) : { data: [] };
  const qs: SecQ[] = (data ?? []).map((q) => ({ id: q.id, stem: q.stem, image: q.image, kind: q.kind, options: [...(q.question_options ?? [])].sort((a, b) => a.position - b.position) }));
  return (<div className="space-y-4">
    <Link href="/atlas" className="text-sm font-black text-info">‹ Back to the Atlas</Link>
    <h1 className="text-3xl capitalize">{key.replace(/-/g, " ") || "Part"} quiz</h1>
    {qs.length === 0 ? <p className="text-muted font-bold">No questions for this part yet.</p> : <PartQuiz qs={qs} />}
    <p className="text-xs text-muted font-semibold">Part quizzes are practice only: no hearts lost and no XP.</p>
  </div>);
}
