import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Bee } from "@/components/Bee";
import { Avatar } from "@/components/Avatar";
import { courseEmoji } from "@/lib/learn";
import { themeFor } from "@/lib/theme";

export const metadata = { title: "Compete" };
type Row = { rank: number; display_name: string; avatar: string; xp: number; accuracy: number; is_me: boolean };
export default async function Compete({ searchParams }: { searchParams: Promise<{ scope?: string; course?: string; module?: string }> }) {
  const sp = await searchParams;
  const scope = sp.scope === "all" ? "all" : "week";
  const { sb } = await requireUser();
  const { data: courses } = await sb.from("courses").select("id,slug,title").order("position");
  const cur = courses?.find((c) => c.id === sp.course) ?? null;
  const course = cur?.id ?? null;
  const { data: mods } = course ? await sb.from("modules").select("id,title,code,semester").eq("course_id", course).not("title", "like", "[SAMPLE]%").order("semester").order("position") : { data: null };
  const mod = mods?.find((m) => m.id === sp.module)?.id ?? null;
  const { data } = await sb.rpc("leaderboard", { p_scope: scope, p_course: course, p_module: mod });
  const rows = (data ?? []) as Row[];
  const q = (o: Record<string, string | null>) => { const p = new URLSearchParams(); Object.entries({ scope, course, module: mod, ...o }).forEach(([k, v]) => v && p.set(k, v)); return `/compete?${p}`; };
  const top = rows.slice(0, 3), rest = rows.slice(3);
  const order = [top[1], top[0], top[2]]; // silver, gold, bronze visual order
  const maxXp = Math.max(1, ...rows.map((r) => r.xp));
  const me = rows.find((r) => r.is_me);
  return (
    <div className="max-w-xl mx-auto space-y-4 themed" style={themeFor(cur?.slug)}>
      <header className="lb-hero">
        <div className="relative"><h1 className="text-2xl text-white">Leaderboard</h1>
          <p className="text-sm font-bold text-white/85">{scope === "week" ? "Resets every Monday 00:00 (Africa/Lagos)" : "Lifetime XP"} · your class only</p>
          {me && <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-sm font-black text-white">You are #{me.rank} · {me.xp} XP</p>}</div>
        <span className="mascot3d"><span className="m-body"><Bee pose="congrats" size={112} /></span></span>
      </header>

      <div className="seg" role="group" aria-label="Period">
        <Link href={q({ scope: "week" })} aria-current={scope === "week" ? "page" : undefined} className={scope === "week" ? "on" : ""}>This week</Link>
        <Link href={q({ scope: "all" })} aria-current={scope === "all" ? "page" : undefined} className={scope === "all" ? "on" : ""}>All time</Link>
      </div>

      <div className="pillrow" role="group" aria-label="Course">
        <Link href={q({ course: null, module: null })} className={`pill ${!course ? "on" : ""}`}>🏆 Overall</Link>
        {courses?.map((c) => <Link key={c.id} href={q({ course: c.id, module: null })} className={`pill ${course === c.id ? "on" : ""}`} style={themeFor(c.slug)}>{courseEmoji(c.slug, c.title)} {c.title}</Link>)}
      </div>
      {mods && mods.length > 0 && <div className="pillrow sm" role="group" aria-label="Module">
        <Link href={q({ module: null })} className={`pill ${!mod ? "on" : ""}`}>All modules</Link>
        {mods.map((m) => <Link key={m.id} href={q({ module: m.id })} className={`pill ${mod === m.id ? "on" : ""}`}>{m.code || m.title}</Link>)}</div>}

      {rows.length === 0 ? (
        <section className="card text-center py-8 space-y-2"><Bee pose="sprint" size={110} /><p className="text-muted font-bold">No XP yet for this period. Be the first on the board!</p></section>
      ) : (<>
        <section aria-label="Top three" className="podium">
          {order.map((r, i) => r ? (
            <div key={r.rank} className={`pod pod-${r.rank}`} style={{ ["--d" as string]: `${i * -0.8}s` }}>
              <div className="pod-av"><Avatar avatar={r.avatar} name={r.display_name} size={r.rank === 1 ? 84 : 66} live={r.is_me || r.rank === 1} crown={r.rank === 1} /></div>
              <div className="pod-name">{r.display_name}{r.is_me ? " (you)" : ""}</div>
              <div className="pod-xp">{r.xp} XP</div>
              <div className="pod-step"><span>{r.rank}</span></div>
            </div>) : <div key={`e${i}`} className="pod" />)}
        </section>
        {rest.length > 0 && <ol className="space-y-2.5" aria-label="Rankings">
          {rest.map((r) => (
            <li key={r.rank} className={`lb-row ${r.is_me ? "me" : ""}`}>
              <span className="lb-rank">{r.rank}</span>
              <Avatar avatar={r.avatar} name={r.display_name} size={46} live={r.is_me} />
              <span className="flex-1 min-w-0">
                <span className="block truncate font-extrabold">{r.display_name}{r.is_me ? " (you)" : ""}</span>
                <span className="lb-bar" aria-hidden><span style={{ width: `${Math.max(6, (r.xp / maxXp) * 100)}%` }} /></span>
                <span className="text-[11px] font-bold text-muted">{r.accuracy}% accuracy</span>
              </span>
              <span className="lb-xp">{r.xp}<small>XP</small></span>
            </li>))}
        </ol>}
      </>)}
      <details className="card text-sm"><summary className="font-black cursor-pointer">How ranking works</summary>
        <p className="mt-2 font-semibold">Ranked by XP. Ties are broken by quiz accuracy, then by who reached their XP first. XP rewards learning; it is not an exam score. You can hide yourself from boards in Profile.</p></details>
    </div>);
}
