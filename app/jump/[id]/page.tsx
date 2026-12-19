import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { JumpQuiz } from "./client";
import type { SecQ } from "@/components/Sections";

export default async function JumpPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, user } = await requireUser();
  const { data: t } = await sb.from("lessons").select("id,title,module_id,position").eq("id", id).maybeSingle();
  if (!t) notFound();
  const [{ data: before }, { data: done }] = await Promise.all([
    sb.from("lessons").select("id,position").eq("module_id", t.module_id).lt("position", t.position).order("position"),
    sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id),
  ]);
  const have = new Set((done ?? []).map((r) => r.lesson_id as string));
  const todo = (before ?? []).filter((l) => !have.has(l.id as string)).map((l) => l.id as string);
  const back = <Link href="/learn" className="text-sm font-black text-info">‹ Back to the map</Link>;
  if (todo.length === 0) return <div className="p-6 space-y-3">{back}<p className="font-bold text-muted">There is nothing to skip here.</p></div>;
  const n = Math.max(12, Math.min(30, 10 + todo.length));
  const { data } = await sb.rpc("blitz_quiz", { p_lessons: todo.slice(0, 80), p_level: "mixed", p_type: "all", p_n: n, p_order: "random", p_style: "all" });
  const qs = (data as SecQ[] | null) ?? [];
  if (qs.length < 12) return <div className="p-6 space-y-3">{back}<p className="font-bold text-muted">There are not enough questions yet to test you for this jump.</p></div>;
  return <JumpQuiz id={id} qs={qs} unit={t.title} />;
}
