import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Bee } from "@/components/Bee";
import { Avatar } from "@/components/Avatar";

export const metadata = { title: "Compete" };
type Row = { rank: number; display_name: string; avatar: string; xp: number; accuracy: number; is_me: boolean };
export default async function Compete({ searchParams }: { searchParams: Promise<{ scope?: string; course?: string; module?: string }> }) {
  const sp = await searchParams;
  const scope = sp.scope === "all" ? "all" : "week";
  const { sb } = await requireUser();
  const { data: courses } = await sb.from("courses").select("id,title").order("position");
  const course = courses?.find((c) => c.id === sp.course)?.id ?? null;
  const { data: mods } = course ? await sb.from("modules").select("id,title,code,semester").eq("course_id", course).order("semester").order("position") : { data: null };
  const mod = mods?.find((m) => m.id === sp.module)?.id ?? null;
  const { data } = await sb.rpc("leaderboard", { p_scope: scope, p_course: course, p_module: mod });
  const rows = (data ?? []) as Row[];
  const q = (o: Record<string, string | null>) => { const p = new URLSearchParams(); Object.entries({ scope, course, module: mod, ...o }).forEach(([k, v]) => v && p.set(k, v)); return `/compete?${p}`; };
  const seg = (href: string, label: string, on: boolean) => (
    <Link key={label} href={href} aria-current={on ? "page" : undefined}
      className={`shrink-0 rounded-2xl border-2 px-4 py-2 text-sm font-black uppercase tracking-wide ${on ? "border-gold bg-gold-soft text-gold-deep" : "border-line text-muted"}`}>{label}</Link>);
  const medal = ["🥇", "🥈", "🥉"];
  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="text-center space-y-1"><Bee pose="congrats" size={110} /><h1 className="text-2xl">Leaderboard</h1>
        <p className="text-sm text-muted">{scope === "week" ? "Resets every Monday 00:00 (Africa/Lagos)." : "Lifetime XP."} Your class only.</p></div>
      <div className="flex gap-2 justify-center" role="group" aria-label="Period">{seg(q({ scope: "week" }), "This week", scope === "week")}{seg(q({ scope: "all" }), "All time", scope === "all")}</div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Course">{seg(q({ course: null, module: null }), "Overall", !course)}{courses?.map((c) => seg(q({ course: c.id, module: null }), c.title, course === c.id))}</div>
      {mods && mods.length > 0 && <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Module">{seg(q({ module: null }), "All modules", !mod)}{mods.map((m) => seg(q({ module: m.id }), m.code || m.title, mod === m.id))}</div>}
      <section aria-label="Leaderboard" className="card !p-2">
        {rows.length ? <ol className="divide-y-2 divide-line">{rows.map((r) => (
          <li key={r.rank} className={`flex items-center gap-3 px-3 py-3 rounded-xl ${r.is_me ? "bg-gold-soft" : ""}`}>
            <span className="w-8 text-center text-lg font-black text-muted">{r.rank <= 3 ? medal[r.rank - 1] : r.rank}</span>
            <Avatar avatar={r.avatar} name={r.display_name} size={44} />
            <span className="flex-1 min-w-0"><span className="block truncate font-extrabold">{r.display_name}{r.is_me ? " (you)" : ""}</span><span className="text-xs text-muted">{r.accuracy}% accuracy</span></span>
            <span className="font-black">{r.xp} XP</span></li>))}</ol>
          : <div className="text-center py-8 space-y-2"><Bee pose="sprint" size={110} /><p className="text-muted font-bold">No XP yet for this period. Be the first on the board!</p></div>}
      </section>
      <details className="card text-sm"><summary className="font-black cursor-pointer">How ranking works</summary>
        <p className="mt-2 font-semibold">Ranked by XP. Ties are broken by quiz accuracy, then by who reached their XP first. XP rewards learning; it is not an exam score. You can hide yourself from boards in Profile.</p></details>
    </div>);
}
