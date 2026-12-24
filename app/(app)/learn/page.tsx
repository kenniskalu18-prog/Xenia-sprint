import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { requireUser, getStats } from "@/lib/session";
import { loadLearn, nextLesson } from "@/lib/learn";
import { enrolAction } from "../actions";
import { Bee } from "@/components/Bee";
import { Mascot } from "@/components/Mascot";
import { PdfCover } from "@/components/PdfCover";
import { Icon } from "@/components/Icons";
import { ChestButton } from "@/components/ChestButton";
import { ScrollToNode } from "@/components/ScrollToNode";
import { JumpHere } from "@/components/JumpHere";
import { UnitBanner, JumpToNow } from "@/components/UnitBanner";
import { NodeStart } from "@/components/NodeStart";
import { Fabs } from "@/components/Fabs";
import { Avatar } from "@/components/Avatar";
import { ProgressBar, Notice } from "@/components/ui";
import { themeFor } from "@/lib/theme";
import { moduleCover } from "@/lib/moduleArt";
import { ClinicalArt, BossArt, BossTrophy } from "@/components/ClinicalArt";
import { BonusChar } from "@/components/BonusChar";
import { CHAR_NAMES } from "@/components/Mascot";

export const metadata = { title: "Learn" };
const OFFSETS = [0, 62, 92, 62, 0, -62, -92, -62];
const ROW = 184;
const NODE_ICONS = ["book", "flask", "heart", "bulb", "target", "flag"] as const;
const GAP = 92;
const PALETTE = [
  { t: "#58CC02", d: "#46A302", h: "#9BE04F" }, { t: "#1CB0F6", d: "#1899D6", h: "#7FD3FB" }, { t: "#A560FF", d: "#8549BA", h: "#C9A0FF" },
  { t: "#FF9600", d: "#CC7800", h: "#FFC26B" }, { t: "#FF4B91", d: "#D33B76", h: "#FF9BC1" }, { t: "#00C2A8", d: "#009C88", h: "#6FE3D3" },
];
/** Sections of up to six lessons; a clinical level closes a section. */
function sectionsOf(titles: string[]) {
  const isClin = (t: string) => t.startsWith("Clinical Level");
  // Units of four to five lessons. A clinical level closes a unit once it holds four lessons; a clinical level straight after another joins that unit.
  let starts: number[] = []; let size = 0, closedByClin = false;
  titles.forEach((t, i) => {
    if (i === 0 || (size > 0 && !(closedByClin && isClin(t)) && (closedByClin || size >= 6 || (size >= 5 && !isClin(t))))) { starts.push(i); size = 0; closedByClin = false; }
    size++;
    if (isClin(t) && size >= 4) closedByClin = true;
  });
  // a unit with fewer than three lessons (for example a lone Final Boss) joins the unit before it
  starts = starts.filter((st, k) => k === 0 || (starts[k + 1] ?? titles.length) - st >= 3 || k === starts.length - 1 && false);
  const secOf = titles.map((_, i) => { let c = 0; starts.forEach((st, k) => { if (i >= st) c = k; }); return c; });
  return { secOf, starts };
}
function trackPath(offs: number[], ys: number[], upto: number, from = 0) {
  const pts = offs.map((o, i) => [160 + o, 46 + ys[i] - 10]);
  let d = `M ${pts[from][0]} ${pts[from][1]}`;
  for (let i = from + 1; i <= Math.min(upto, pts.length - 1); i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const h = (y1 - y0) * 0.55;
    d += ` C ${x0} ${y0 + h}, ${x1} ${y1 - h}, ${x1} ${y1}`;
  }
  return d;
}

/** Lessons whose first slide is from an unrelated deck: they keep their own picture instead. */
const NO_SLIDE_COVER = new Set(["214b184b-3565-438c-92d8-99efef1ba033"]);
export default async function Learn({ searchParams }: { searchParams: Promise<{ c?: string; m?: string; s?: string; l?: string; welcome?: string }> }) {
  const sp = await searchParams;
  const saved = ((await cookies()).get("xs_learn")?.value ?? "").split(".");
  const c = sp.c ?? (saved[0] || undefined);
  const { m: mParam, l: lParam, welcome } = sp;
  const sParam = sp.s ?? (sp.c ? undefined : saved[1]);
  const { sb, user, profile } = await requireUser();
  const [{ courses, doneIds }, s, { data: qp }] = await Promise.all([loadLearn(sb, user.id), getStats(), sb.rpc("my_quiz_progress")]);
  const quizPct = new Map(((qp ?? []) as { lesson_id: string; correct: number; total: number }[]).map((r) => [r.lesson_id, r.total ? Math.round((r.correct / r.total) * 100) : 0]));
  const mine = courses.filter((x) => x.enrolled);
  const course = courses.find((x) => x.slug === c) ?? mine[0] ?? null;
  const wantMod = mParam ?? (await cookies()).get("xs_mod")?.value;
  const nextAny = course ? nextLesson(course, doneIds) : null;
  const activeMod = course ? (course.modules.find((x) => x.id === wantMod) ?? course.modules.find((x) => nextAny && x.lessons.some((l) => l.id === nextAny.id)) ?? course.modules.find((x) => x.lessons.length) ?? null) : null;
  // Free mode: only the first lesson of each topic opens.
  const { data: access } = await sb.rpc("has_access");
  const open = access === false ? new Set((((await sb.rpc("free_lessons")).data as string[] | null) ?? [])) : null;
  // The picture on each lesson is its first class slide, the same preview the library shows.
  const cover = new Map<string, string>();
  if (activeMod?.lessons.length) {
    const { data: srows } = await sb.from("lesson_sections").select("lesson_id,position,slides").in("lesson_id", activeMod.lessons.map((l) => l.id)).order("position");
    for (const r of (srows ?? []) as { lesson_id: string; slides: { id?: string }[] | null }[]) {
      if (cover.has(r.lesson_id) || NO_SLIDE_COVER.has(r.lesson_id)) continue;
      const id = (r.slides ?? []).map((x) => x?.id).find((x): x is string => !!x && !x.startsWith("own-") && !x.startsWith("https://"));
      if (id) cover.set(r.lesson_id, id);
    }
  }
  const scoped = course && activeMod ? { ...course, modules: [activeMod] } : course;
  const next = scoped ? nextLesson(scoped, doneIds) : null;
  const sem = [1, 2, 3].includes(Number(sParam)) ? Number(sParam) : (activeMod?.semester ?? 1);
  const goal = s?.daily_goal ?? 1, today = s?.today_lessons ?? 0;

  const upNextCard = (() => { if (!course || !activeMod || !activeMod.lessons.length) return null; const mods = course.modules.filter((m) => m.lessons.length); const at = mods.findIndex((m) => m.id === activeMod.id); const nm = at >= 0 ? mods[at + 1] : null; if (!nm) return null;
    return (<div className="mx-4 mt-2 rounded-2xl border-2 border-line bg-white p-4 text-center space-y-1"><div className="text-xs font-black uppercase tracking-widest text-muted">Up next</div><div className="text-xl font-black">{nm.code}</div><p className="text-sm font-semibold text-muted">{nm.title}</p>
                  <JumpHere moduleId={nm.id} slug={course.slug} code={nm.code} /></div>); })();
  return (
    <div className="themed lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 items-start" style={themeFor(course?.slug)}>
      <div className="max-w-xl mx-auto w-full space-y-4">
        {welcome && <Notice kind="ok">Welcome aboard, {profile.display_name}! Tap the glowing circle to start your first lesson.</Notice>}

        {!course && (
          <div className="text-center space-y-4 py-10"><Bee pose="welcome" size={150} />
            <h1 className="text-2xl">Pick your first subject</h1><p className="text-muted">Choose what you want to study and your learning path appears here.</p>
            <Link href="/subjects" className="btn btn-gold">Choose subjects</Link></div>)}

        {course && (<>
          {!activeMod && <div className="text-center space-y-3 py-10"><Bee pose="laptop" size={150} />
            <h1 className="text-2xl">{course.title}</h1><p className="text-muted">Lessons for this subject are not ready yet. Check back soon, or open the picture at the top to switch subject.</p>
            <Link href="/subjects" className="btn">Add or change subjects</Link></div>}

          {activeMod && (<>
            <section aria-label={activeMod.title} className="learn-bleed">
              
              <div className="track">
                {(() => {
                  const ls = activeMod.lessons; const { secOf, starts } = sectionsOf(ls.map((x) => x.title));
                  const secs = starts.map((st, k) => { const first = ls.slice(st).find((x) => !x.title.startsWith("Clinical Level")) ?? ls[st]; const c = PALETTE[k % PALETTE.length]; return { id: `sec-${k}`, label: `Unit ${k + 1}`, title: first.title, ...c, top: ls.slice(0, st).length * ROW + k * GAP }; });
                  return <UnitBanner secs={secs} right={<Fabs code={activeMod.code} />} />;
                })()}
                <div id="track-inner" className="track-inner" style={{ height: activeMod.lessons.length * ROW - 28 + (sectionsOf(activeMod.lessons.map((x) => x.title)).starts.length) * GAP }}>
                  {(() => {
                    const ls = activeMod.lessons; const { starts } = sectionsOf(ls.map((x) => x.title));
                    return starts.map((st, k) => { const first = ls.slice(st).find((x) => !x.title.startsWith("Clinical Level")) ?? ls[st]; const c = PALETTE[k % PALETTE.length];
                      return <div key={k} id={`sec-${k}`} className="sec-div" style={{ top: st * ROW + k * GAP + 6, color: c.d }}><span className="sec-line" style={{ background: c.t }} /><span className="sec-name">{first.title}</span><span className="sec-line" style={{ background: c.t }} />{k > 0 && !doneIds.has(first.id) && !!first.prerequisite_lesson_id && !doneIds.has(first.prerequisite_lesson_id) && <Link href={`/jump/${first.id}`} className="jump-here" aria-label={`Jump to ${first.title}. A strict test.`}>JUMP HERE?</Link>}</div>; });
                  })()}
                  {activeMod.lessons.length > 0 && (() => {
                    const ls = activeMod.lessons; const { secOf } = sectionsOf(ls.map((x) => x.title));
                    const offs = ls.map((_, i) => OFFSETS[i % OFFSETS.length]);
                    const ys = ls.map((_, i) => i * ROW + 10 + (secOf[i] + 1) * GAP);
                    const H = ls.length * ROW + 30 + (secOf[secOf.length - 1] + 1) * GAP;
                    const reached = ls.reduce((m, l, i) => (doneIds.has(l.id) || next?.id === l.id ? i : m), 0);
                    return (<svg className="track-svg" width="320" height={H} viewBox={`0 0 320 ${H}`} aria-hidden>
                      <path d={trackPath(offs, ys, offs.length)} fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="22" strokeLinecap="round" />
                      <path d={trackPath(offs, ys, offs.length)} fill="none" stroke="#8a93a6" strokeOpacity=".22" strokeWidth="14" strokeLinecap="round" />
                      <path d={trackPath(offs, ys, offs.length)} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />
                      {ls.slice(0, reached).map((_, j) => <g key={j}><path d={trackPath(offs, ys, j + 1, j)} fill="none" stroke={PALETTE[secOf[j] % PALETTE.length].t} strokeWidth="14" strokeLinecap="round" />
                        <path d={trackPath(offs, ys, j + 1, j)} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeDasharray="1 12" strokeLinecap="round" /></g>)}
                    </svg>);
                  })()}
                  <ol>
                  {(() => { const t = lParam && activeMod.lessons.some((x) => x.id === lParam) ? lParam : next?.id; return t ? <ScrollToNode id={`node-${t}`} /> : null; })()}
                  {next && <JumpToNow id={`node-${next.id}`} />}
                  {activeMod.lessons.map((l, i) => {
                    const secOfAll = sectionsOf(activeMod.lessons.map((x) => x.title)).secOf;
                    const clin = l.title.startsWith("Clinical Level");
                    const num = activeMod.lessons.slice(0, i + 1).filter((x) => !x.title.startsWith("Clinical Level")).length;
                    const paid = !!open && !open.has(l.id);
                    const done = doneIds.has(l.id), locked = paid || (!!l.prerequisite_lesson_id && !doneIds.has(l.prerequisite_lesson_id)), current = !paid && next?.id === l.id;
                    const off = OFFSETS[i % OFFSETS.length];
                    const boss = l.title.startsWith("Final Boss");
                    const cls = clin ? (done ? "node-done node-clin-done" : locked ? "node-locked node-clin-locked" : "node-clinical") : boss ? (done ? "node-boss node-done" : locked ? "node-boss node-locked" : "node-boss") : done ? "node-done" : current ? "node-current" : locked ? "node-locked" : "node-open";
                    const label = `${l.title}${done ? ", completed" : current ? ", up next" : locked ? ", locked" : ""}`;
                    if (paid) return (<li key={l.id} id={`node-${l.id}`} className="track-row" style={{ top: i * ROW + 10 + (secOfAll[i] + 1) * GAP, left: off }}>
                      <div className="relative" style={{ isolation: "isolate" }}><a href="/plans" aria-label={`${l.title}, opens with a plan`} className="node node-locked" style={{ display: "grid", placeItems: "center" }}><Icon name="lock" size={34} /></a></div>
                      <span className="node-label">{l.title}</span></li>);
                    return (
                      <li key={l.id} id={`node-${l.id}`} className="track-row" style={{ top: i * ROW + 10 + (secOfAll[i] + 1) * GAP, left: off, "--t": PALETTE[secOfAll[i] % PALETTE.length].t, "--t-d": PALETTE[secOfAll[i] % PALETTE.length].d, "--t-hi": PALETTE[secOfAll[i] % PALETTE.length].h } as React.CSSProperties}>
                        {!clin && <span className={`row-num ${off > 0 ? "r" : "l"}`} aria-hidden>{num}</span>}
                        {clin ? null : boss && !done && !locked ? <span className="bubble boss-bubble" style={{ top: -92 }}>BOSS</span> : current && <span className="bubble" style={{ top: -22 }}>{quizPct.get(l.id) ? "Continue" : "Start"}</span>}
                        <div className={`relative ${!locked ? `float float-${(i % 3) + 1}` : ""}`} style={{ isolation: "isolate" }}>
                          {current && <span className="halo" aria-hidden />}
                          {current && <span className="node-pulse" aria-hidden />}
                          {(() => {
                            const pic = moduleCover(activeMod.code, course.slug);
                            const inner = (<>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              {done && !boss ? <span className="np-tick" aria-hidden><Icon name="check" size={46} /></span>
                                : boss ? <span className="np-img" style={{ overflow: "hidden" }}><BossArt src={pic} /></span>
                                : <img className="np-img" src={pic} alt="" loading={i < 4 ? "eager" : "lazy"} decoding="async" draggable={false} style={{ objectFit: "contain", padding: "9%", background: "#ffffff" }} />}
                              {!locked && !done && (() => { const pc = quizPct.get(l.id) ?? 0; const C = 2 * Math.PI * 47; return (
                                <><svg className="node-ring" viewBox="0 0 100 100" aria-hidden><circle className="rg-bg" cx="50" cy="50" r="47" /><circle className="rg-fg" cx="50" cy="50" r="47" strokeDasharray={C} strokeDashoffset={C * (1 - pc / 100)} /></svg>{pc > 0 && <span className="ring-pct">{pc}%</span>}</>); })()}
                              <span className="np-badge" aria-hidden><Icon name={locked ? "lock" : done ? "check" : clin ? "admin" : boss ? "trophy" : current ? "star" : "book"} size={16} /></span>
                              {boss && <BossTrophy id={l.id} />}
                            </>);
                            if (clin) { let a = i; while (a > 0 && !activeMod.lessons[a - 1].title.startsWith("Clinical Level")) a--; const grp = activeMod.lessons.slice(a, i); const rem = grp.filter((x) => !doneIds.has(x.id)).length;
                              const cbody = done ? "Clinical level complete" : locked ? `Finish ${rem} more lesson${rem === 1 ? "" : "s"} above to unlock this clinical level.` : `Patient cases that test the last ${grp.length} lesson${grp.length === 1 ? "" : "s"}. Take it when you are ready.`;
                              return (<NodeStart href={`/lesson/${l.id}`} label={`${label}. Clinical quiz`} className={`clin-node ${done ? "is-done" : locked ? "is-locked" : "is-open"}`} title={l.title} no={num} total={0} xp={15} state={locked ? "locked" : done ? "done" : "open"} off={off} body={cbody} noCta>
                              <svg className="clin-flag" viewBox="0 0 48 56" aria-hidden><defs>
                                <linearGradient id={`cg-${l.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF1A8" /><stop offset=".45" stopColor="#FFC93C" /><stop offset="1" stopColor="#C98A00" /></linearGradient>
                                <linearGradient id={`ci-${l.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--t-hi, #B07CFF)" /><stop offset="1" stopColor="var(--t-d, #6A3DE0)" /></linearGradient></defs>
                                <path d="M24 2 43 9v15c0 13-8.5 21.500-19 27C13.500 45.500 5 37 5 24V9z" fill={`url(#cg-${l.id})`} stroke="#8A5A00" strokeWidth="1.500" strokeLinejoin="round" />
                                <path d="M24 7 38.500 12.500V24c0 10-6.500 17.500-14.500 22C16 41.500 9.500 34 9.500 24V12.500z" fill={`url(#ci-${l.id})`} />
                                <path d="M21.500 16h5v7h7v5h-7v7h-5v-7h-7v-5h7z" fill="#fff" /><path d="M13 10.500 24 6.500" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" /></svg>
                              <span className="clin-medal">{done ? <span className="np-tick" aria-hidden><Icon name="check" size={46} /></span> : <ClinicalArt src={moduleCover(activeMod.code, course.slug)} />}</span>
                              {locked && <span className="clin-lock" aria-hidden><Icon name="lock" size={15} /></span>}
                            </NodeStart>); }
                            return <NodeStart href={`/lesson/${l.id}`} label={locked ? (boss ? `${label}. Locked until you finish the lessons above` : `${label}. You can read the notes, but the quiz unlocks after the previous lesson`) : label} body={boss && locked ? "Finish the lessons and clinical levels above to unlock the Final Boss." : undefined} noCta={boss} className={`node node-pic ${cls}`} title={l.title} no={num} total={activeMod.lessons.filter((x) => !x.title.startsWith("Clinical Level")).length} xp={15} state={locked ? "locked" : done ? "done" : "open"} off={off}>{inner}</NodeStart>;
                          })()}
                        </div>
                        <span className="node-label">{l.title}</span>
                        
                        {l.is_sample && <span className="chip mt-1">Sample</span>}
                        {(() => {
                          const cur = activeMod.lessons.findIndex((x) => x.id === next?.id);
                          if (i === 0 || i % 3 !== 1 || (cur >= 0 && Math.abs(i - cur) <= 1) || i >= activeMod.lessons.length - 1) return null;
                          const k = Math.floor(i / 3);
                          return k % 2 === 1
                            ? <span className="decor" style={{ left: off > 0 ? 6 : 226, top: 0 }}><ChestButton chestKey={`${activeMod.id}-${i}`} lessonId={l.id} done={done} tier={(k >> 1) % 4} size={84} shift={-off + 160 - ((off > 0 ? 6 : 226) + 42)} /></span>
                            : null;
                        })()}
                        {(() => {
                          const { starts: sts } = sectionsOf(activeMod.lessons.map((x) => x.title));
                          const loc = i - sts[secOfAll[i]];
                          const u0 = activeMod.lessons[sts[secOfAll[i]]]; const unitOpen = !u0.prerequisite_lesson_id || doneIds.has(u0.prerequisite_lesson_id);
                          if (clin || boss || !unitOpen || (loc !== 1 && loc !== 3) || i >= activeMod.lessons.length - 1) return null;
                          const ch = CHAR_NAMES.filter((n) => n !== "blitz")[(secOfAll[i] * 2 + (loc === 3 ? 1 : 0) + activeMod.code.length) % (CHAR_NAMES.length - 1)];
                          const onLeft = off > 0 ? true : off < 0 ? false : (secOfAll[i] * 2 + (loc === 3 ? 1 : 0)) % 2 === 0;
                          // Sits on the side away from the path, in the gap below the lesson label, never over the text.
                          if (loc === 1) { const right = off >= 0; return <span className="decor" style={{ left: (right ? 246 : 0) - off, top: -104 }}><BonusChar id={`${activeMod.id}-${i}`} lessonId={l.id} char={ch} side={right ? "r" : "l"} /></span>; }
                          return <span className="decor" style={{ left: 160 - off + (onLeft ? -128 : 128) - 37, top: 112 }}><BonusChar id={`${activeMod.id}-${i}`} lessonId={l.id} char={ch} side={onLeft ? "l" : "r"} /></span>;
                        })()}
                      </li>);
                  })}
                  </ol>
                </div>
              </div>
              {(() => { const mods = course.modules.filter((m) => m.lessons.length); const at = mods.findIndex((m) => m.id === activeMod.id); const nm = at >= 0 ? mods[at + 1] : null; if (!activeMod.lessons.length) return null;
                if (!nm) {
                  const others = [
                    ...mods.filter((m) => m.id !== activeMod.id).map((m) => ({ m, slug: course.slug })),
                    ...mine.filter((x) => x.id !== course.id).flatMap((x) => x.modules.filter((m) => m.lessons.length).map((m) => ({ m, slug: x.slug }))),
                  ].slice(0, 4);
                  if (!others.length) return null;
                  return (<div className="mx-4 mt-10 mb-4 rounded-2xl border-2 border-line p-4 space-y-3"><div className="text-center"><div className="text-xs font-black uppercase tracking-widest text-muted">Keep going</div><p className="text-sm font-semibold text-muted">You reached the end of {activeMod.code}. Jump to another module to keep your streak alive, or revisit one to revise.</p></div>
                    {others.map(({ m, slug }) => (<div key={m.id} className="flex items-center gap-3 rounded-xl border border-line p-3"><div className="min-w-0 flex-1"><div className="font-black">{m.code}</div><p className="truncate text-xs font-semibold text-muted">{m.title}</p></div><div className="w-28 shrink-0"><JumpHere moduleId={m.id} slug={slug} code={m.code} /></div></div>))}</div>);
                }
                return <div className="hidden lg:block">{upNextCard}</div>; })()}
              {!activeMod.lessons.length && <div className="card text-center space-y-2"><Bee pose="study" size={110} /><p className="font-bold">Lessons for this module are coming soon.</p></div>}
            </section></>)}
          {!course.modules.length && <div className="card text-center space-y-2"><Bee pose="study" size={110} /><p className="font-bold">No lessons here yet.</p><p className="text-sm text-muted">Approved class content will appear on this path.</p></div>}
          {activeMod && activeMod.lessons.length > 0 && !next && <div className="card text-center space-y-2"><Bee pose="congrats" size={120} /><p className="font-black text-lg">Path complete!</p><p className="text-sm text-muted">New lessons will show up here as they are published.</p></div>}
        </>)}
      </div>

      {upNextCard && <div className="lg:hidden relative z-0 mb-4 pt-3 scroll-mt-24">{upNextCard}</div>}
      {/* Right column (desktop) / below the path on mobile */}
      <aside className="relative z-10 mt-2 lg:mt-0 space-y-4 lg:sticky lg:top-20 max-w-xl mx-auto w-full lg:max-w-none">
        <section className={`card space-y-3 ${!activeMod && course ? "hidden" : ""}`} aria-labelledby="goal">
          <div className="flex items-center justify-between"><h2 id="goal" className="text-lg">Daily goal</h2><span className="font-black text-gold-deep">{Math.min(today, goal)}/{goal}</span></div>
          <ProgressBar value={today} max={goal} label="Daily goal progress" />
          <p className="text-xs text-muted">{s?.goal_met ? "Goal done. Nicely paced!" : "Finish a lesson to keep your streak alive."} Days follow {s?.timezone ?? "Africa/Lagos"} time.</p>
        </section>
        <Suspense fallback={<div className="skel h-48" />}>{profile.cohort_id ? <MiniBoard mod={activeMod?.id ?? null} course={course?.id ?? null} /> : <section className="card space-y-1"><h2 className="text-lg">Learning on your own</h2><p className="text-sm text-muted">Class leaderboards are optional. <Link href="/compete" className="font-black text-info">Join a class</Link> any time to compare with classmates.</p></section>}</Suspense>
      </aside>
    </div>
  );
}

async function Announcements() {
  const { sb } = await requireUser();
  const { data: ann } = await sb.from("announcements").select("id,title,body").eq("published", true).order("created_at", { ascending: false }).limit(2);
  return <>{ann?.map((a) => <Notice key={a.id}><b>{a.title}</b>{a.body ? `: ${a.body}` : ""}</Notice>)}</>;
}
async function MiniBoard({ mod, course }: { mod: string | null; course: string | null }) {
  const { sb } = await requireUser();
  const { data: board } = await sb.rpc("leaderboard", mod ? { p_scope: "all", p_course: null, p_module: mod } : { p_scope: "week", p_course: null });
  const rows = (board ?? []) as { rank: number; display_name: string; avatar: string; xp: number; is_me: boolean }[];
  return (
    <section className="card space-y-2" aria-labelledby="lb">
      <div className="flex items-center justify-between"><h2 id="lb" className="text-lg">{mod ? "Module board" : "This week"}</h2><Link className="text-sm font-black uppercase tracking-wide text-info" href={mod ? `/compete/class?scope=all${course ? `&course=${course}` : ""}&module=${mod}` : "/compete"}>View all</Link></div>
      {rows.length ? <ol className="space-y-1">{rows.slice(0, 3).map((r) => (
        <li key={r.rank} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 ${r.is_me ? "bg-gold-soft" : ""}`}>
          <span className="w-5 text-center font-black text-muted">{r.rank}</span><Avatar avatar={r.avatar} name={r.display_name} size={32} />
          <span className="flex-1 truncate font-extrabold">{r.display_name}</span><span className="text-sm font-black text-muted">{r.xp} XP</span></li>))}</ol>
        : <p className="text-sm text-muted">Finish a lesson to appear on this week&apos;s board.</p>}
    </section>);
}
