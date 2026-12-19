import Link from "next/link";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Your progress" };
type Mod = { id: string; code: string; title: string };
const DAY = 86400000;
const bar = (p: number, color = "var(--color-ok)") => <span className="block h-2.5 rounded-full bg-line overflow-hidden"><span className="block h-full rounded-full" style={{ width: `${p}%`, background: color }} /></span>;

export default async function LibraryProgress({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const only = ((await searchParams).m ?? "").trim();
  const { sb, user, isStaff } = await requireUser();
  const [{ data: courses }, { data: mods }, { data: enr }] = await Promise.all([
    sb.from("courses").select("id").order("position"),
    sb.from("modules").select("id,course_id,code,title,position,status").order("position"),
    sb.from("course_enrollments").select("course_id").eq("user_id", user.id),
  ]);
  const mine = new Set((enr ?? []).map((e) => e.course_id as string));
  const okCourse = new Set((courses ?? []).filter((c) => isStaff || mine.has(c.id as string)).map((c) => c.id as string));
  const list: Mod[] = (mods ?? []).filter((m) => okCourse.has(m.course_id as string) && m.code && m.status !== "archived").map((m) => ({ id: m.id as string, code: m.code as string, title: m.title as string }));
  const scoped = only && list.some((m) => m.code === only);
  if (scoped) { const keep = list.filter((m) => m.code === only); list.length = 0; list.push(...keep); }
  const codes = list.map((m) => m.code);
  const since = new Date(Date.now() - 90 * DAY).toISOString();
  const [{ data: li }, { data: pr }, { data: tt }, { data: al }] = await Promise.all([
    codes.length ? sb.from("library_items").select("kind,module_code").in("module_code", codes) : Promise.resolve({ data: [] as { kind: string; module_code: string }[] }),
    sb.from("library_progress").select("item_key,module_code,created_at").eq("user_id", user.id).not("item_key", "like", "textbook-%").not("item_key", "like", "slides-bk-%").limit(2000),
    sb.from("library_totals").select("module_code,total").eq("user_id", user.id),
    sb.from("answer_log").select("lesson_id,correct,created_at").eq("user_id", user.id).gte("created_at", since).order("created_at", { ascending: false }).limit(5000),
  ]);
  const lessonIds = [...new Set((al ?? []).map((r) => r.lesson_id as string))];
  const { data: ls } = lessonIds.length ? await sb.from("lessons").select("id,module_id").in("id", lessonIds) : { data: [] as { id: string; module_id: string }[] };
  const modOfLesson = new Map((ls ?? []).map((l) => [l.id as string, l.module_id as string]));
  const codeOfMod = new Map(list.map((m) => [m.id, m.code]));

  const tot = new Map((tt ?? []).map((r) => [r.module_code as string, r.total as number]));
  const countKind = (code: string, kind: string) => (li ?? []).filter((e) => e.module_code === code && e.kind === kind).length;
  const total = (code: string) => tot.get(code) ?? (countKind(code, "slides") + countKind(code, "video"));
  const doneBy = (code: string, pre?: string) => (pr ?? []).filter((r) => r.module_code === code && (!pre || String(r.item_key).startsWith(pre))).length;
  const pct = (d: number, t: number) => (t ? Math.min(100, Math.round((d / t) * 100)) : 0);

  const acc = new Map<string, { ok: number; n: number }>();
  for (const r of al ?? []) { const c = codeOfMod.get(modOfLesson.get(r.lesson_id as string) ?? ""); if (!c) continue; const a = acc.get(c) ?? { ok: 0, n: 0 }; a.n++; if (r.correct) a.ok++; acc.set(c, a); }
  const accOf = (c: string) => { const a = acc.get(c); return a && a.n >= 10 ? Math.round((a.ok / a.n) * 100) : null; };

  const rows = list.map((m) => { const t = total(m.code), d = Math.min(doneBy(m.code), t || doneBy(m.code)); return { ...m, t, d, p: pct(d, t), a: accOf(m.code), n: acc.get(m.code)?.n ?? 0 }; });
  const allT = rows.reduce((s, r) => s + r.t, 0), allD = rows.reduce((s, r) => s + r.d, 0), overall = pct(allD, allT);
  const kinds = [{ k: "Slides", pre: "slides-", kind: "slides" }, { k: "Videos", pre: "video-", kind: "video" }].map((x) => { const t = codes.reduce((s, c) => s + countKind(c, x.kind), 0), d = codes.reduce((s, c) => s + doneBy(c, x.pre), 0); return { ...x, t, d: Math.min(d, t), p: pct(Math.min(d, t), t) }; });

  // Last 14 days: library items finished plus questions answered.
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * DAY); return { key: d.toISOString().slice(0, 10), label: d.toLocaleDateString("en-GB", { weekday: "narrow" }), n: 0 }; });
  const hit = (iso: string) => { const k = iso.slice(0, 10); const d = days.find((x) => x.key === k); if (d) d.n++; };
  for (const r of pr ?? []) hit(r.created_at as string); for (const r of al ?? []) hit(r.created_at as string);
  const maxD = Math.max(1, ...days.map((d) => d.n)), activeDays = days.filter((d) => d.n > 0).length;

  const recentBy = new Map<string, number>(); const cut = Date.now() - 14 * DAY;
  for (const r of pr ?? []) if (new Date(r.created_at as string).getTime() >= cut) recentBy.set(r.module_code as string, (recentBy.get(r.module_code as string) ?? 0) + 1);
  for (const r of al ?? []) if (new Date(r.created_at as string).getTime() >= cut) { const c = codeOfMod.get(modOfLesson.get(r.lesson_id as string) ?? ""); if (c) recentBy.set(c, (recentBy.get(c) ?? 0) + 1); }
  const focusTot = [...recentBy.values()].reduce((a, b) => a + b, 0);
  const focus = [...recentBy.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c, n]) => ({ c, share: pct(n, focusTot) }));

  const strong = rows.filter((r) => r.a !== null && r.a >= 75).sort((a, b) => (b.a ?? 0) - (a.a ?? 0)).slice(0, 3);
  const weak = rows.filter((r) => r.a !== null && r.a < 65).sort((a, b) => (a.a ?? 0) - (b.a ?? 0)).slice(0, 3);
  const prio = rows.map((r) => ({ r, score: (100 - r.p) * 0.5 + (100 - (r.a ?? 50)) * 0.5 })).sort((a, b) => b.score - a.score).slice(0, 3);
  const why = (r: (typeof rows)[number]) => r.a !== null && r.a < 65 ? `Your answers here are ${r.a}% correct and ${r.p}% of the library is done.` : r.p < 20 ? `Only ${r.p}% of the library is done. Start with the first topic.` : r.a === null ? `${r.p}% of the library is done. Answer some questions to see how you are doing.` : `${r.p}% of the library is done and your answers are ${r.a}% correct. Keep going.`;

  return (<div className="space-y-5">
    <div><Link href={scoped ? `/library/${encodeURIComponent(only)}` : "/library"} className="text-sm font-black text-info">← {scoped ? only : "Library"}</Link><h1 className="text-2xl font-black mt-1">{scoped ? `${only} progress` : "Your progress"}</h1></div>
    <section className="card flex items-center gap-4" aria-label={`Overall ${overall} percent`}>
      <span className="lib-hring lib-hring-lg" style={{ ["--p" as string]: overall }}><span>{overall}%</span></span>
      <div className="min-w-0 flex-1"><div className="font-black text-lg">{allD} of {allT} done</div><div className="text-sm font-semibold text-muted">{scoped ? `Slides and videos in ${only}. Each slide deck and each video counts as one item.` : "Slides and videos across your modules. Each slide deck and each video counts as one item."} {activeDays} active day{activeDays === 1 ? "" : "s"} in the last 2 weeks.</div></div>
    </section>

    <section className="card space-y-3"><h2 className="font-black">By type</h2>
      {kinds.map((x) => <div key={x.k} className="space-y-1"><div className="flex justify-between text-sm font-black"><span>{x.k}</span><span className="tabular-nums text-muted">{x.d} of {x.t} · {x.p}%</span></div>{bar(x.p)}</div>)}
    </section>

    <section className="card space-y-3"><h2 className="font-black">Last 14 days</h2>
      <div className="flex items-end gap-1.5 h-24" role="img" aria-label="Activity in the last 14 days">{days.map((d) => <div key={d.key} className="flex-1 flex flex-col items-center justify-end gap-1 h-full"><span className="w-full rounded-md" style={{ height: `${Math.max(d.n ? 8 : 3, (d.n / maxD) * 100)}%`, background: d.n ? "var(--color-ok)" : "var(--color-line)" }} /><span className="text-[10px] font-black text-muted">{d.label}</span></div>)}</div>
    </section>

    <section className="card space-y-3"><h2 className="font-black">Modules</h2>
      {rows.map((r) => <Link key={r.code} href={`/library/${encodeURIComponent(r.code)}`} className="block space-y-1">
        <div className="flex justify-between items-baseline gap-3 text-sm"><span className="font-black truncate">{r.code} <span className="font-semibold text-muted">{r.title}</span></span><span className="tabular-nums font-black text-muted shrink-0">{r.p}%</span></div>
        {bar(r.p)}<div className="text-xs font-semibold text-muted">{r.d} of {r.t} done{r.a !== null ? ` · ${r.a}% of answers correct` : ""}</div></Link>)}
      {rows.length === 0 && <p className="text-sm font-semibold text-muted">Enrol in a course to see its library.</p>}
    </section>

    <section className="card space-y-3"><h2 className="font-black">Where you focus</h2>
      {focus.length ? focus.map((f) => <div key={f.c} className="space-y-1"><div className="flex justify-between text-sm font-black"><span>{f.c}</span><span className="tabular-nums text-muted">{f.share}%</span></div>{bar(f.share, "var(--color-info)")}</div>) : <p className="text-sm font-semibold text-muted">Nothing in the last 2 weeks yet. Finish a slide or video to start your picture.</p>}
    </section>

    <section className="grid gap-3 sm:grid-cols-2">
      <div className="card space-y-2"><h2 className="font-black text-ok-dark">Strengths</h2>{strong.length ? strong.map((r) => <div key={r.code} className="flex justify-between text-sm font-bold"><span>{r.code}</span><span className="tabular-nums">{r.a}% correct</span></div>) : <p className="text-sm font-semibold text-muted">Answer at least 10 questions in a module to see it here.</p>}</div>
      <div className="card space-y-2"><h2 className="font-black text-bad-dark">Needs work</h2>{weak.length ? weak.map((r) => <div key={r.code} className="flex justify-between text-sm font-bold"><span>{r.code}</span><span className="tabular-nums">{r.a}% correct</span></div>) : <p className="text-sm font-semibold text-muted">Nothing below 65% so far.</p>}</div>
    </section>

    <section className="card space-y-3"><h2 className="font-black">What to do next</h2>
      {prio.length ? prio.map(({ r }, i) => <Link key={r.code} href={`/library/${encodeURIComponent(r.code)}`} className="flex gap-3 items-start"><span className="h-7 w-7 shrink-0 rounded-full bg-ink text-paper grid place-items-center text-xs font-black">{i + 1}</span><span className="min-w-0"><span className="block font-black">{r.code} <span className="font-semibold text-muted">{r.title}</span></span><span className="block text-sm font-semibold text-muted">{why(r)}</span></span></Link>) : <p className="text-sm font-semibold text-muted">Nothing to prioritise yet.</p>}
    </section>
  </div>);
}
