import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { STUDY_PLAN } from "@/lib/studyPlan";
import { moduleCover } from "@/lib/moduleArt";

export const metadata = { title: "Study plan" };

export default async function PlanPage({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code);
  const plan = STUDY_PLAN[code];
  if (!plan) notFound();
  const { sb, user } = await requireUser();
  const { data: mod } = await sb.from("modules").select("id,title").eq("code", code).maybeSingle();
  const { data: lessons } = mod ? await sb.from("lessons").select("id,title").eq("module_id", mod.id).eq("status", "published") : { data: [] };
  const byTitle = new Map((lessons ?? []).map((l) => [l.title as string, l.id as string]));
  const { data: prog } = await sb.from("lesson_progress").select("lesson_id").eq("user_id", user.id);
  const done = new Set((prog ?? []).map((p) => p.lesson_id as string));
  return (<div className="space-y-4 max-w-2xl mx-auto">
    <Link href={`/library/${encodeURIComponent(code)}`} className="text-sm font-black text-info">‹ Back</Link>
    <header><div className="text-xs font-black uppercase tracking-widest text-muted">{code}</div><h1 className="text-3xl">Week by week</h1><p className="text-sm font-semibold text-muted">{mod?.title as string}. One focus each week: study the lessons in order, then use the steps and the memory aid.</p></header>
    {plan.map((w) => (<section key={w.week} className="card space-y-3">
      <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold font-black text-ink">{w.week}</span><h2 className="text-lg font-black">{w.title}</h2></div>
      <p className="font-semibold">{w.goal}</p>
      <ul className="space-y-1">{w.lessons.map((t) => { const id = byTitle.get(t); const ok = id && done.has(id);
        return <li key={t} className="flex items-center justify-between gap-2 rounded-xl border-2 border-line px-3 py-2 text-sm font-bold">{id ? <Link href={`/lesson/${id}?from=${encodeURIComponent(`/plan/${code}`)}`} className="flex items-center gap-3 text-info"><span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border-2" style={{ background: t.startsWith("Clinical Level") ? "linear-gradient(145deg,#B58BFF,#5B2FC0)" : "#ffffff", borderColor: t.startsWith("Clinical Level") ? "#9B6BFF" : "var(--color-line)" }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={moduleCover(code, "anatomy")} alt="" width={44} height={44} loading="lazy" style={{ width: "86%", height: "86%", objectFit: "contain" }} /></span><span>{t}</span></Link> : <span className="text-muted">{t}</span>}{ok && <span className="text-xs font-black text-ok">Done</span>}</li>; })}</ul>
      <ol className="list-decimal space-y-1 pl-5 text-sm font-semibold">{w.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="rounded-xl bg-gold/20 px-3 py-2 text-sm font-bold">Memory aid: {w.memory}</p>
    </section>))}
  </div>);
}
