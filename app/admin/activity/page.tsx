import { requireUser } from "@/lib/session";
import { Stat } from "@/components/ui";

export const metadata = { title: "Learner activity" };
export const dynamic = "force-dynamic";

type Row = { id: string; name: string | null; email: string | null; status: string; joined: string; last_sign_in: string | null; last_active: string | null; xp: number; lessons_done: number; sections_done: number; answers_7d: number; answers_total: number; accuracy: number | null; active_days_30: number; violations: number; courses: string[]; current: { lesson: string; module: string; at: string } | null; last_lessons: { lesson: string; at: string }[] };

function ago(t: string | null) {
  if (!t) return "never";
  const s = (Date.now() - new Date(t).getTime()) / 1000;
  if (s < 90) return "just now"; if (s < 3600) return `${Math.round(s / 60)} min ago`; if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
}
const when = (t: string | null) => t ? new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "never";

export default async function Activity() {
  const { sb, roles } = await requireUser();
  if (!roles.includes("super_admin")) return <div className="card">Super admin only.</div>;
  const { data } = await sb.rpc("admin_activity");
  const rows = ((data ?? []) as Row[]);
  const now = Date.now();
  const within = (t: string | null, d: number) => !!t && now - new Date(t).getTime() < d * 864e5;
  const heavy = [...rows].sort((a, b) => b.active_days_30 - a.active_days_30 || b.answers_7d - a.answers_7d).slice(0, 5);
  return (<>
    <h1 className="text-2xl font-black">Learner activity</h1>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat label="Learners" value={rows.length} />
      <Stat label="Active today" value={rows.filter((r) => within(r.last_active, 1)).length} />
      <Stat label="Active (7 days)" value={rows.filter((r) => within(r.last_active, 7)).length} />
      <Stat label="Not seen (7 days+)" value={rows.filter((r) => !within(r.last_active, 7)).length} />
    </div>
    <section className="card space-y-2"><h2 className="font-black">Most frequent users (last 30 days)</h2>
      <ol className="text-sm divide-y divide-line">{heavy.map((r, i) => <li key={r.id} className="flex items-center justify-between py-1.5 gap-2"><span className="font-bold">{i + 1}. {r.name || r.email}</span><span className="text-muted">{r.active_days_30} active days · {r.answers_7d} answers this week</span></li>)}</ol></section>
    <section className="space-y-3"><h2 className="font-black">Everyone, most recently active first</h2>
      {rows.map((r) => (
        <article key={r.id} className="card space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0"><div className="font-black truncate">{r.name || "No name"}{r.status !== "active" && <span className="chip ml-2">{r.status}</span>}</div><div className="text-xs text-muted truncate">{r.email}</div></div>
            <div className="text-right text-xs"><div className="font-black">Last active {ago(r.last_active)}</div><div className="text-muted">Last sign-in {when(r.last_sign_in)}</div></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
            <div><b>{r.active_days_30}</b> <span className="text-muted">active days / 30</span></div>
            <div><b>{r.xp}</b> <span className="text-muted">XP</span></div>
            <div><b>{r.lessons_done}</b> <span className="text-muted">lessons done</span></div>
            <div><b>{r.sections_done}</b> <span className="text-muted">sections read</span></div>
            <div><b>{r.answers_total}</b> <span className="text-muted">answers ({r.answers_7d} this week)</span></div>
            <div><b>{r.accuracy ?? "–"}{r.accuracy != null && "%"}</b> <span className="text-muted">accuracy</span></div>
            <div><b>{r.violations}</b> <span className="text-muted">integrity flags</span></div>
            <div><span className="text-muted">Joined</span> <b>{when(r.joined)}</b></div>
          </div>
          <div className="text-sm"><span className="text-muted">Courses: </span><b>{r.courses.length ? r.courses.join(", ") : "none"}</b></div>
          <div className="text-sm"><span className="text-muted">Working on: </span><b>{r.current ? `${r.current.module}: ${r.current.lesson}` : "nothing yet"}</b>{r.current && <span className="text-muted"> ({ago(r.current.at)})</span>}</div>
          {r.last_lessons.length > 0 && <div className="text-xs text-muted">Recently finished: {r.last_lessons.map((l) => `${l.lesson} (${ago(l.at)})`).join(" · ")}</div>}
        </article>))}
    </section>
  </>);
}
