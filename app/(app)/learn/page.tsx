import Link from "next/link";
import { requireUser, getStats } from "@/lib/session";
import { loadLearn, nextLesson, courseEmoji } from "@/lib/learn";
import { enrolAction } from "../actions";
import { Bee } from "@/components/Bee";
import { Icon } from "@/components/Icons";
import { Avatar } from "@/components/Avatar";
import { ProgressBar, Notice } from "@/components/ui";

export const metadata = { title: "Learn" };
const OFFSETS = [0, 46, 70, 46, 0, -46, -70, -46];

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
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 items-start">
      <div className="max-w-xl mx-auto w-full space-y-4">
        {welcome && <Notice kind="ok">Welcome aboard, {profile.display_name}! Tap the glowing circle to start your first lesson.</Notice>}
        {ann?.map((a) => <Notice key={a.id}><b>{a.title}</b>{a.body ? `: ${a.body}` : ""}</Notice>)}

        {/* Subject switcher */}
        <nav aria-label="Subjects" className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {mine.map((x) => (
            <Link key={x.id} href={`/learn?c=${x.slug}`} aria-current={course?.id === x.id ? "page" : undefined}
              className={`shrink-0 inline-flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 font-black text-sm ${course?.id === x.id ? "border-gold bg-gold-soft text-gold-deep" : "border-line text-muted"}`}>
              <span aria-hidden>{courseEmoji(x.slug, x.title)}</span>{x.title}</Link>))}
          <Link href="/subjects" className="shrink-0 inline-flex items-center gap-1.5 rounded-2xl border-2 border-dashed border-line px-3.5 py-2 font-black text-sm text-muted"><Icon name="plus" size={16} />{mine.length ? "Subjects" : "Pick subjects"}</Link>
        </nav>

        {!course && (
          <div className="text-center space-y-4 py-10"><Bee pose="welcome" size={150} />
            <h1 className="text-2xl">Pick your first subject</h1><p className="text-muted">Choose what you want to study and your learning path appears here.</p>
            <Link href="/subjects" className="btn btn-gold">Choose subjects</Link></div>)}

        {course && (<>
          {!course.enrolled && (
            <div className="card flex items-center justify-between gap-3"><span className="font-bold">You are not enrolled in {course.title}.</span>
              <form action={enrolAction}><input type="hidden" name="course" value={course.id} /><input type="hidden" name="op" value="join" /><button className="btn btn-gold !min-h-10">Enrol</button></form></div>)}
          <div className="rounded-3xl p-4 text-white flex items-center justify-between gap-3" style={{ background: course.color }}>
            <div><div className="text-xs font-black uppercase tracking-widest opacity-80">{course.done}/{course.total} lessons</div><h1 className="text-2xl leading-tight">{course.title}</h1></div>
            <span className="text-4xl" aria-hidden>{courseEmoji(course.slug, course.title)}</span>
          </div>

          {!activeMod && (<section aria-label="Modules" className="space-y-3">
            <div className="flex gap-2" role="tablist" aria-label="Semester">{[1, 2, 3].map((n) => (
              <Link key={n} href={`/learn?c=${course.slug}&s=${n}`} aria-current={sem === n ? "page" : undefined}
                className={`flex-1 text-center rounded-2xl border-2 px-2 py-2 text-xs font-black uppercase tracking-wide ${sem === n ? "border-gold bg-gold-soft text-gold-deep" : "border-line text-muted"}`}>{SEM[n - 1]} semester</Link>))}</div>
            {course.modules.filter((x) => x.semester === sem).map((x) => {
              const d = x.lessons.filter((l) => doneIds.has(l.id)).length;
              return (
                <Link key={x.id} href={`/learn?c=${course.slug}&m=${x.id}`} className="card block space-y-2 hover:border-gold">
                  <div className="flex items-center justify-between gap-2"><span className="chip">{x.code || "Module"}</span><span className="text-xs font-black text-muted">{x.lessons.length ? `${d}/${x.lessons.length} lessons` : "Coming soon"}</span></div>
                  <h2 className="text-lg leading-tight">{x.title}</h2>
                  {x.summary && <p className="text-sm text-muted font-semibold">{x.summary}</p>}
                  {x.lessons.length > 0 && <ProgressBar value={d} max={x.lessons.length} label={`${x.title} progress`} />}
                </Link>);
            })}
            {!course.modules.some((x) => x.semester === sem) && <div className="card text-center space-y-2"><Bee pose="study" size={100} /><p className="font-bold">{SEM[sem - 1]} semester modules are coming soon.</p></div>}
          </section>)}

          {activeMod && (<>
            <Link href={`/learn?c=${course.slug}&s=${activeMod.semester}`} className="inline-flex items-center gap-1 text-sm font-black uppercase tracking-wide text-info">← All modules</Link>
            <section aria-label={activeMod.title} className="space-y-1">
              <div className="rounded-2xl border-2 border-line px-4 py-3 text-center"><div className="text-[11px] font-black uppercase tracking-widest text-muted">{activeMod.code}</div><h2 className="text-lg">{activeMod.title}</h2></div>
              <ol className="flex flex-col items-center py-6">
                {activeMod.lessons.map((l, i) => {
                  const done = doneIds.has(l.id), locked = !!l.prerequisite_lesson_id && !doneIds.has(l.prerequisite_lesson_id), current = next?.id === l.id;
                  const off = OFFSETS[i % OFFSETS.length];
                  const cls = done ? "node-done" : current ? "node-current" : locked ? "node-locked" : "node-open";
                  const label = `${l.title}${done ? ", completed" : current ? ", up next" : locked ? ", locked" : ""}`;
                  return (
                    <li key={l.id} className="relative flex flex-col items-center w-full pb-9" style={{ transform: `translateX(${off}px)` }}>
                      {current && <span className="absolute -top-7 z-10 rounded-xl border-2 border-line bg-white px-3 py-1 text-xs font-black uppercase tracking-wider text-gold-deep shadow-[0_3px_0_#e5e5e5] after:content-[''] after:absolute after:left-1/2 after:-bottom-[7px] after:-translate-x-1/2 after:size-3 after:rotate-45 after:bg-white after:border-r-2 after:border-b-2 after:border-line">Start</span>}
                      {locked ? <span className={`node ${cls}`} aria-label={label}><Icon name="lock" size={30} /></span>
                        : <Link href={`/lesson/${l.id}`} aria-label={label} className={`node ${cls}`}><Icon name={done ? "check" : current ? "star" : "book"} size={34} /></Link>}
                      <span className="mt-3 text-sm font-extrabold text-center max-w-[11rem] leading-tight">{l.title}</span>
                      {l.is_sample && <span className="chip mt-1">Sample</span>}
                      {current && <span className="absolute pointer-events-none" style={{ [off <= 0 ? "left" : "right"]: "calc(50% + 70px)", top: -24 }}><Bee pose="welcome" size={88} /></span>}
                    </li>);
                })}
              </ol>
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
