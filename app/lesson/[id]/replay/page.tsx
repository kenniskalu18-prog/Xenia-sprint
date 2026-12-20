import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { Replay } from "./client";
import type { SecQ } from "@/components/Sections";

export default async function ReplayPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  const { id } = await params;
  const mode = (await searchParams).m === "legendary" ? "legendary" : "review";
  const { sb, user } = await requireUser();
  const [{ data: lesson }, { data: done }] = await Promise.all([
    sb.from("lessons").select("id,title").eq("id", id).maybeSingle(),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("lesson_id", id).maybeSingle(),
  ]);
  if (!lesson) notFound();
  if (!done) return (<div className="p-6 space-y-3"><Link href="/learn" className="text-sm font-black text-info">‹ Back</Link><p className="font-bold text-muted">Finish this lesson first.</p></div>);
  const n = mode === "legendary" ? 25 : 10;
  // Legendary prefers hard questions and tops up from the rest of the lesson when there are too few.
  let { data } = mode === "legendary" ? await sb.rpc("blitz_quiz", { p_lessons: [id], p_level: "hard", p_type: "all", p_n: n, p_order: "random", p_style: "all" }) : { data: [] as SecQ[] };
  let qs = (data as SecQ[] | null) ?? [];
  if (qs.length < n) {
    const { data: more } = await sb.rpc("blitz_quiz", { p_lessons: [id], p_level: "mixed", p_type: "all", p_n: 40, p_order: "random", p_style: "all" });
    const have = new Set(qs.map((q) => q.id));
    qs = [...qs, ...(((more as SecQ[] | null) ?? []).filter((q) => !have.has(q.id)))].slice(0, n);
  }
  if (qs.length < (mode === "legendary" ? 10 : 5)) return (<div className="p-6 space-y-3"><Link href="/learn" className="text-sm font-black text-info">‹ Back</Link><p className="font-bold text-muted">Not enough questions for this lesson yet.</p></div>);
  let gold = 0, gems = 0;
  if (mode === "legendary") { const { data: w } = await sb.from("wallet").select("gold,gems").eq("user_id", user.id).maybeSingle(); gold = w?.gold ?? 0; gems = w?.gems ?? 0; }
  return <Replay id={id} mode={mode} qs={qs} title={lesson.title} gold={gold} gems={gems} />;
}
