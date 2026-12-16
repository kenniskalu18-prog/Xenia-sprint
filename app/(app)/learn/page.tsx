import Link from "next/link";
import { requireUser, getStats } from "@/lib/session";
import { loadLearn, nextLesson, courseEmoji } from "@/lib/learn";
import { enrolAction } from "../actions";
import { Bee } from "@/components/Bee";
import { Icon } from "@/components/Icons";
import { Avatar } from "@/components/Avatar";
import { ProgressBar, Notice } from "@/components/ui";
import { themeFor } from "@/lib/theme";
import { Carousel } from "@/components/Carousel";
import { Ring } from "@/components/Ring";

export const metadata = { title: "Learn" };
const OFFSETS = [0, 62, 92, 62, 0, -62, -92, -62];
const ROW = 150;
const NODE_ICONS = ["book", "flask", "heart", "bulb", "target", "flag"] as const;
function trackPath(offs: number[], upto: number) {
  const pts = offs.map((o, i) => [160 + o, 46 + i * ROW]);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i <= Math.min(upto, pts.length - 1); i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` C ${x0} ${y0 + ROW * 0.55}, ${x1} ${y1 - ROW * 0.55}, ${x1} ${y1}`;
  }
  return d;
}

export default async function Learn({ searchParams }: { searchParams: Promise<{ c?: string; m?: string; s?: string; welcome?: string }> }) {
  const { c, m: mParam, s: sParam, welcome } = await searchParams;
  const { sb, user, profile } = await requireUser();
  const [{ courses, doneIds }, s, { data: board }, { data: ann }] = await Promise.all([
    loadLearn(sb, user.id), getStats(),
    sb.rpc("leaderboard", mParam ? { p_scope: "all", p_course: null, p_module: mParam } : { p_scope: "week", p_course: null }),
    sb.from("announcements").select("id,title,body").eq("published", true).order("created_at", { ascending: false }).limit(2),
  ]);
  const mine = courses.filter((x) => x.enrolled);
  const course = courses.find((x) => x.slug === c) ?? mine[0] ?? null;
  const activeMod = course?.modules.find((x) => x.id === mParam) ?? null;
  const scoped = course && activeMod ? { ...course, modules: [activeMod] } : course;
  const next = scoped ? nextLesson(scoped, doneIds) : null;
  const sem = [1, 2, 3].includes(Number(sParam)) ? Number(sParam) : (activeMod?.semester ?? 1);
  const SEM = ["First", "Second", "Third"];
  const rows = (board ?? []) as { rank: number; display_name: string; avatar: string; xp: number; is_me: boolean }[];
  const goal = s?.daily_goal ?? 1, today = s?.today_lessons ?? 0;

  return (
    <div className="themed lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 items-start" style={themeFor(course?.slug)}>
      <div className="max-w-xl mx-auto w-full space-y-4">
        {welcome && <Notice kind="ok">Welcome aboard, {profile.display_name}! Tap the glowing circle to start your first lesson.</Notice>}
        {ann?.map((a) => <Notice key={a.id}><b>{a.title}</b>{a.body ? `: ${a.body}` : ""}</Notice>)}

        {/* Subject picker: floating, scrollable cards */}
        {!activeMod && mine.length > 0 && (
          <section aria-label="Subjects">
            <Carousel label="Your subjects" focusKey={course?.slug}>
              {mine.map((x, i) => { const on = course?.id === x.id; return (
                <Link key={x.id} href={`/learn?c=${x.slug}`} scroll={false} data-active={on} aria-current={on ? "page" : undefined} style={{ ...themeFor(x.slug), ["--d" as string]: `${i * -1.3}s` }}
                  className={`subj-card ${on ? "is-active" : ""}`}>
                  <span className="subj-orb" aria-hidden /><span className="subj-orb o2" aria-hidden />
                  <span className="subj-emoji" aria-hidden>{courseEmoji(x.slug, x.title)}</span>
                  <span className="relative mt-auto block">
                    <span className="block text-[11px] font-black uppercase tracking-widest opacity-85">{x.done}/{x.total} lessons</span>
                    <span className="block text-xl font-black leading-tight">{x.title}</span>
                  </span>
                  <span className="subj-ring"><Ring value={x.done} max={x.total} size={50} stroke={6} /></span>
                </Link>); })}
              <Link href="/subjects" className="subj-card subj-add" style={{ ["--d" as string]: "-2s" }}><span className="text-4xl font-black" aria-hidden>+</span><span className="font-black">{mine.length ? "Add subject" : "Pick subjects"}</span></Link>
            </Carousel>
          </section>)}

        {!course && (
          <div className="text-center space-y-4 py-10"><Bee pose="welcome" size={150} />
            <h1 className="text-2xl">Pick your first subject</h1><p className="text-muted">Choose what you want to study and your learning path appears here.</p>
            <Link href="/subjects" className="btn btn-gold">Choose subjects</Link></div>)}

        {course && (<>
          {!course.enrolled && (
            <div className="card flex items-center justify-between gap-3"><span className="font-bold">You are not enrolled in {course.title}.</span>
              <form action={enrolAction}><input type="hidden" name="course" value={course.id} /><input type="hidden" name="op" value="join" /><button className="btn btn-gold !min-h-10">Enrol</button></form></div>)}
          <div className="rounded-3xl p-4 text-white flex items-center justify-between gap-3 relative overflow-hidden" style={{ background: "linear-gradient(135deg, var(--t-hi) -40%, var(--t) 35%, var(--t-d) 110%)", boxShadow: "0 6px 0 var(--t-d)" }}>
            <span aria-hidden className="absolute -right-6 -top-6 size-32 rounded-full bg-white/15" /><span aria-hidden className="absolute right-16 -bottom-10 size-24 rounded-full bg-white/10" />
            <div className="relative"><div className="text-xs font-black uppercase tracking-widest opacity-90">{course.done}/{course.total} lessons</div><h1 className="text-2xl leading-tight">{course.title}</h1></div>
            <span className="text-4xl float relative" aria-hidden>{courseEmoji(course.slug, course.title)}</span>
          </div>

          {!activeMod && (<section aria-label="Modules" className="space-y-3">
            <div className="seg" role="tablist" aria-label="Semester">{[1, 2, 3].map((n) => (
              <Link key={n} href={`/learn?c=${course.slug}&s=${n}`} scroll={false} aria-current={sem === n ? "page" : undefined} className={sem === n ? "on" : ""}>{SEM[n - 1]}<span className="hidden sm:inline"> semester</span></Link>))}</div>
            <Carousel label={`${SEM[sem - 1]} semester modules`} focusKey={`${course.slug}-${sem}`}>
            {course.modules.filter((x) => x.semester === sem).map((x, i) => {
              const d = x.lessons.filter((l) => doneIds.has(l.id)).length, n = x.lessons.length;
              const soon = n === 0;
              return (
                <Link key={x.id} href={`/learn?c=${course.slug}&m=${x.id}`} style={{ ["--d" as string]: `${i * -1.1}s` }} className={`mod-card ${soon ? "is-soon" : ""}`}>
                  <span className="mod-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  <span className="subj-orb" aria-hidden /><span className="subj-orb o2" aria-hidden />
                  <span className="relative flex items-center justify-between gap-2"><span className="mod-chip">{x.code || "Module"}</span>{!soon && <Ring value={d} max={n} size={46} stroke={5.5} />}</span>
                  <span className="relative mt-3 block text-xl font-black leading-tight">{x.title}</span>
                  {x.summary && <span className="relative mt-1.5 block text-[13px] font-semibold opacity-90 line-clamp-3">{x.summary}</span>}
                  <span className="relative mt-auto pt-4 flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wide opacity-90">{soon ? "Coming soon" : `${d}/${n} lessons`}</span>
                    {!soon && <span className="mod-go">{d === 0 ? "Start" : d === n ? "Review" : "Continue"} →</span>}
                  </span>
                </Link>);
            })}
            </Carousel>
            {!course.modules.some((x) => x.semester === sem) && <div className="card text-center space-y-2"><Bee pose="study" size={100} /><p className="font-bold">{SEM[sem - 1]} semester modules are coming soon.</p></div>}
          </section>)}

          {activeMod && (<>
            <Link href={`/learn?c=${course.slug}&s=${activeMod.semester}`} className="inline-flex items-center gap-1 text-sm font-black uppercase tracking-wide text-info">← All modules</Link>
            <section aria-label={activeMod.title} className="space-y-1">
              <div className="rounded-2xl border-2 border-line px-4 py-3 text-center"><div className="text-[11px] font-black uppercase tracking-widest text-muted">{activeMod.code}</div><h2 className="text-lg">{activeMod.title}</h2></div>
              <div className="track">
                <div className="track-inner" style={{ height: activeMod.lessons.length * ROW + 30 }}>
                  {activeMod.lessons.length > 0 && (() => {
                    const offs = activeMod.lessons.map((_, i) => OFFSETS[i % OFFSETS.length]);
                    const reached = activeMod.lessons.reduce((m, l, i) => (doneIds.has(l.id) || next?.id === l.id ? i : m), 0);
                    const H = activeMod.lessons.length * ROW + 30;
                    return (<svg className="track-svg" width="320" height={H} viewBox={`0 0 320 ${H}`} aria-hidden>
                      <path d={trackPath(offs, offs.length)} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="22" strokeLinecap="round" />
                      <path d={trackPath(offs, offs.length)} fill="none" stroke="var(--t)" strokeOpacity=".22" strokeWidth="14" strokeLinecap="round" />
                      <path d={trackPath(offs, offs.length)} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
                      <path d={trackPath(offs, reached)} fill="none" stroke="var(--t)" strokeWidth="14" strokeLinecap="round" />
                      <path d={trackPath(offs, reached)} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
                    </svg>);
                  })()}
                  <ol>
                  {activeMod.lessons.map((l, i) => {
                    const done = doneIds.has(l.id), locked = !!l.prerequisite_lesson_id && !doneIds.has(l.prerequisite_lesson_id), current = next?.id === l.id;
                    const off = OFFSETS[i % OFFSETS.length];
                    const cls = done ? "node-done" : current ? "node-current" : locked ? "node-locked" : "node-open";
                    const label = `${l.title}${done ? ", completed" : current ? ", up next" : locked ? ", locked" : ""}`;
                    return (
                      <li key={l.id} className="track-row" style={{ top: i * ROW + 10, transform: `translateX(${off}px)` }}>
                        {current && <span className="bubble" style={{ top: -22 }}>Start</span>}
                        <div className={`relative ${!locked ? `float float-${(i % 3) + 1}` : ""}`}>
                          {current && <span className="halo" aria-hidden />}
                          {locked ? <span className={`node ${cls}`} aria-label={label}><Icon name="lock" size={30} /></span>
                            : <Link href={`/lesson/${l.id}`} aria-label={label} className={`node ${cls}`}><Icon name={done ? "check" : current ? "star" : i === activeMod.lessons.length - 1 ? "trophy" : NODE_ICONS[i % NODE_ICONS.length]} size={34} /></Link>}
                        </div>
                        <span className="mt-3 text-[13px] font-extrabold text-center max-w-[10.5rem] leading-tight bg-white/80 rounded-lg px-1.5 py-0.5">{l.title}</span>
                        {l.is_sample && <span className="chip mt-1">Sample</span>}
                        {current && <span className="mascot" style={{ left: off > 0 ? 24 : 208, top: -22 }}><Bee pose="welcome" size={96} /><span className="mascot-shadow" /></span>}
                      </li>);
                  })}
                  </ol>
                </div>
              </div>
              {!activeMod.lessons.length && <div className="card text-center space-y-2"><Bee pose="study" size={110} /><p className="font-bold">Lessons for this module are coming soon.</p></div>}
            </section></>)}
          {!course.modules.length && <div className="card text-center space-y-2"><Bee pose="study" size={110} /><p className="font-bold">No lessons here yet.</p><p className="text-sm text-muted">Approved class content will appear on this path.</p></div>}
          {activeMod && activeMod.lessons.length > 0 && !next && <div className="card text-center space-y-2"><Bee pose="congrats" size={120} /><p className="font-black text-lg">Path complete!</p><p className="text-sm text-muted">New lessons will show up here as they are published.</p></div>}
        </>)}
      </div>

      {/* Right column (desktop) / below the path on mobile */}
      <aside className="mt-6 lg:mt-0 space-y-4 lg:sticky lg:top-20 max-w-xl mx-auto w-full lg:max-w-none">
        <section className="card space-y-3" aria-labelledby="goal">
          <div className="flex items-center justify-between"><h2 id="goal" className="text-lg">Daily goal</h2><span className="font-black text-gold-deep">{Math.min(today, goal)}/{goal}</span></div>
          <ProgressBar value={today} max={goal} label="Daily goal progress" />
          <p className="text-xs text-muted">{s?.goal_met ? "Goal done. Nicely paced!" : "Finish a lesson to keep your streak alive."} Days follow {s?.timezone ?? "Africa/Lagos"} time.</p>
        </section>
        <section className="card space-y-2" aria-labelledby="lb">
          <div className="flex items-center justify-between"><h2 id="lb" className="text-lg">{activeMod ? "Module board" : "This week"}</h2><Link className="text-sm font-black uppercase tracking-wide text-info" href={activeMod ? `/compete?course=${course?.id}&module=${activeMod.id}&scope=all` : "/compete"}>View all</Link></div>
          {rows.length ? <ol className="space-y-1">{rows.slice(0, 5).map((r) => (
            <li key={r.rank} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 ${r.is_me ? "bg-gold-soft" : ""}`}>
              <span className="w-5 text-center font-black text-muted">{r.rank}</span><Avatar avatar={r.avatar} name={r.display_name} size={32} />
              <span className="flex-1 truncate font-extrabold">{r.display_name}</span><span className="text-sm font-black text-muted">{r.xp} XP</span></li>))}</ol>
            : <p className="text-sm text-muted">Finish a lesson to appear on this week&apos;s board.</p>}
        </section>
      </aside>
    </div>
  );
}
