import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Notice } from "@/components/ui";

export const metadata = { title: "Compete" };
export default async function Compete({ searchParams }: { searchParams: Promise<{ scope?: string; course?: string }> }) {
  const sp = await searchParams;
  const scope = sp.scope === "all" ? "all" : "week";
  const { sb } = await requireUser();
  const { data: courses } = await sb.from("courses").select("id,title").order("position");
  const course = courses?.find((c) => c.id === sp.course)?.id ?? null;
  const { data } = await sb.rpc("leaderboard", { p_scope: scope, p_course: course });
  const rows = (data ?? []) as { rank: number; display_name: string; xp: number; accuracy: number; is_me: boolean }[];
  const tab = (href: string, label: string, on: boolean) => <Link key={label} href={href} aria-current={on ? "page" : undefined} className={`btn ${on ? "btn-ink" : ""} !min-h-9 !py-1`}>{label}</Link>;
  const q = (o: Record<string, string | null>) => { const p = new URLSearchParams(); Object.entries({ scope, course, ...o }).forEach(([k, v]) => v && p.set(k, v)); return `/compete?${p}`; };
  return (<>
    <h1 className="text-2xl font-black">Compete</h1>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Period">{tab(q({ scope: "week" }), "This week", scope === "week")}{tab(q({ scope: "all" }), "All time", scope === "all")}</div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Course">{tab(q({ course: null }), "Overall", !course)}{courses?.map((c) => tab(q({ course: c.id }), c.title, course === c.id))}</div>
    <section className="card" aria-label="Leaderboard">
      <p className="text-xs text-muted mb-2">{scope === "week" ? "Resets every Monday 00:00 (Africa/Lagos)." : "Lifetime XP."} Your class only. Display names only.</p>
      {rows.length ? <ol className="divide-y divide-line">{rows.map((r) => (
        <li key={r.rank} className={`flex items-center gap-3 py-2 px-2 rounded-lg ${r.is_me ? "bg-gold-soft font-bold" : ""}`}>
          <span className="w-8 text-center font-black">{r.rank <= 3 ? ["🥇", "🥈", "🥉"][r.rank - 1] : r.rank}</span>
          <span className="flex-1 truncate">{r.display_name}{r.is_me ? " (you)" : ""}</span>
          <span className="text-xs text-muted">{r.accuracy}% acc.</span><span className="w-20 text-right">{r.xp} XP</span></li>))}</ol>
        : <p className="text-muted">No XP yet for this period. Be the first on the board.</p>}
    </section>
    <details className="card text-sm"><summary className="font-bold cursor-pointer">How ranking works</summary>
      <p className="mt-2">Ranked by XP. Ties are broken by quiz accuracy, then by who reached their XP first. XP rewards learning; it is not an exam score. You can hide yourself from boards in Profile.</p></details>
    <Notice>Leagues, weekly challenges, squads and awards are planned for the next phase. This board is the Phase 1 competition.</Notice>
  </>);
}
