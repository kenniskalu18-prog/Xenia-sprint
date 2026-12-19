import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Stat } from "@/components/ui";

export const metadata = { title: "Admin overview" };
export default async function Admin() {
  const { sb } = await requireUser();
  const { data } = await sb.rpc("admin_stats");
  const s = (data ?? {}) as Record<string, number | Record<string, number>>;
  const { count: openPeople } = await sb.from("user_reports").select("id", { count: "exact", head: true }).eq("resolved", false);
  return (<>
    <h1 className="text-2xl font-black">Overview</h1>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat label="Learners" value={s.students as number ?? 0} /><Stat label="Active (7d)" value={s.active_7d as number ?? 0} />
      <Stat label="Lessons done (7d)" value={s.lessons_completed_7d as number ?? 0} /><Stat label="Quiz accuracy" value={s.quiz_accuracy_pct != null ? `${s.quiz_accuracy_pct}%` : "–"} />
      <Stat label="In review" value={s.in_review as number ?? 0} /><Stat label="Open reports" value={s.open_reports as number ?? 0} /><Stat label="People reports" value={openPeople ?? 0} />
    </div>
    <section className="card"><h2 className="font-black mb-2">Enrolments by course</h2>
      <ul className="text-sm">{Object.entries((s.enrolments ?? {}) as Record<string, number>).map(([k, v]) => <li key={k} className="flex justify-between py-1"><span>{k}</span><b>{v}</b></li>)}</ul></section>
    <section className="card"><h2 className="font-black mb-2">Today&apos;s learners by lessons completed</h2>
      <ul className="text-sm">{Object.entries((s.streak_distribution ?? {}) as Record<string, number>).map(([k, v]) => <li key={k} className="flex justify-between py-1"><span>{k === "5" ? "5+" : k} lesson(s)</span><b>{v}</b></li>)}
        {!Object.keys((s.streak_distribution ?? {}) as object).length && <li className="text-muted">No activity yet today.</li>}</ul></section>
    <p className="text-sm text-muted">Aggregates only: no emails or private identifiers are shown here. Start in <Link className="underline" href="/admin/content">Content</Link>.</p>
  </>);
}
