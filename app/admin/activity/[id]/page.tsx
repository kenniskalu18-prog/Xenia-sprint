import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Stat } from "@/components/ui";
import { hrs } from "@/lib/hrs";

export const dynamic = "force-dynamic";
type Base = { id: string; name: string | null; email: string | null; status: string; joined: string; last_sign_in: string | null; last_active: string | null; last_ping?: string | null; xp: number; lessons_done: number; sections_done: number; answers_total: number; accuracy: number | null; active_days_30: number; violations: number; courses: string[]; current: { lesson: string; module: string; at: string } | null };
type Det = { usage: { day: string; minutes: number }[]; recent_lessons: { lesson?: string; title?: string; at?: string; completed_at?: string }[]; by_module: { module: string; done: number; total: number }[]; recent_answers: Record<string, unknown>[]; violations: Record<string, unknown>[] };
const when = (t: string | null | undefined) => t ? new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "never";

type BD = { areas: { day: string; area: string; label: string; minutes: number }[]; events: { at: string; kind: string; label: string }[]; answers: { day: string; n: number; right: number }[] };
const RANGES: [string, string, number][] = [["1", "Today", 1], ["7", "7 days", 7], ["30", "30 days", 30], ["90", "90 days", 90]];
const COLORS: Record<string, string> = { Lessons: "#6A3DE0", Slides: "#1CB0F6", Textbooks: "#0E7C9B", Videos: "#FF4B4B", Library: "#8A5CF6", Quizzes: "#58CC02", Flashcards: "#FFC800", Notes: "#FF9600", Atlas: "#E64A8D", Games: "#2BB673", Planner: "#9AA5B1", Friends: "#FF7A2F", Home: "#B9C0C9" };

export default async function Person({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  const { id } = await params; const rg = Number((await searchParams).r) || 7;
  const { sb, roles } = await requireUser();
  if (!roles.includes("super_admin")) return <div className="card">Super admin only.</div>;
  const [{ data: all }, { data: d }, { data: bdRaw }, { data: dvRaw }] = await Promise.all([sb.rpc("admin_activity"), sb.rpc("admin_user_detail", { p_user: id }), sb.rpc("admin_user_breakdown", { p_user: id }), sb.rpc("admin_user_devices", { p_user: id })]);
  const dv = (dvRaw ?? { count: 0, swaps: 0, devices: [] }) as { count: number; swaps: number; devices: { id: string; label: string; first: string; last: string; active: boolean }[] };
  const bd = (bdRaw ?? { areas: [], events: [], answers: [] }) as BD;
  const r = ((all ?? []) as Base[]).find((x) => x.id === id);
  if (!r) return <div className="card">Learner not found.</div>;
  const det = (d ?? { usage: [], recent_lessons: [], by_module: [], recent_answers: [], violations: [] }) as Det;
  const usage = [...det.usage].sort((a, b) => a.day.localeCompare(b.day));
  const todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  const dayOf = (n: number) => new Date(new Date(todayKey).getTime() - n * 864e5).toISOString().slice(0, 10);
  const between = (from: number, to: number) => usage.filter((x) => x.day <= dayOf(from) && x.day > dayOf(to)).reduce((s, x) => s + x.minutes, 0);
  const sumN = (n: number) => between(0, n);
  const today = usage.find((x) => x.day === todayKey)?.minutes ?? 0;
  const um = new Map(usage.map((x) => [x.day, x.minutes]));
  const last30 = Array.from({ length: 30 }, (_, i) => { const day = dayOf(29 - i); return { day, minutes: um.get(day) ?? 0 }; });
  const max = Math.max(1, ...last30.map((x) => x.minutes));
  const weeks: { label: string; m: number }[] = [];
  for (let i = 0; i < 8; i++) weeks.push({ label: i === 0 ? "This week" : `${i}w ago`, m: between(i * 7, i * 7 + 7) });
  const from = dayOf(rg - 1);
  const ar = bd.areas.filter((x) => x.day >= from);
  const byArea = new Map<string, number>(); ar.forEach((x) => byArea.set(x.area, (byArea.get(x.area) ?? 0) + x.minutes));
  const areaList = [...byArea.entries()].sort((a, b) => b[1] - a[1]); const areaTotal = areaList.reduce((t, [, m]) => t + m, 0) || 1;
  const byItem = new Map<string, { area: string; label: string; m: number }>(); ar.filter((x) => x.label).forEach((x) => { const k = x.area + "|" + x.label; const o = byItem.get(k) ?? { area: x.area, label: x.label, m: 0 }; o.m += x.minutes; byItem.set(k, o); });
  const items = [...byItem.values()].sort((a, b) => b.m - a.m).slice(0, 40);
  const evs = bd.events.filter((e) => e.at.slice(0, 10) >= from);
  const ans = bd.answers.filter((x) => x.day >= from); const ansN = ans.reduce((t, x) => t + x.n, 0), ansR = ans.reduce((t, x) => t + x.right, 0);
  const count = (k: string) => evs.filter((e) => e.kind === k).length;
  const stamp = (t: string) => new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  return (<>
    <Link href="/admin/activity" className="text-sm font-black text-info">← All learners</Link>
    <header><h1 className="text-2xl font-black">{r.name || "No name"}</h1><p className="text-sm text-muted font-semibold">{r.email}{r.status !== "active" ? ` · ${r.status}` : ""}</p></header>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3"><Stat label="Today" value={hrs(today)} /><Stat label="7 days" value={hrs(sumN(7))} /><Stat label="30 days" value={hrs(sumN(30))} /><Stat label="90 days" value={hrs(sumN(90))} /></div>
    <section className="card space-y-2"><h2 className="font-black">Devices</h2>
      <p className="text-sm font-semibold text-muted">{dv.count} {dv.count === 1 ? "device" : "devices"} used, {dv.swaps} {dv.swaps === 1 ? "switch" : "switches"} between devices. Only one device can be signed in at a time.</p>
      {dv.devices.length === 0 ? <p className="text-sm text-muted">No device recorded yet. It is recorded the next time they open the app.</p> : <ul className="space-y-1.5">{dv.devices.map((x) => (<li key={x.id} className="flex items-center justify-between gap-3 rounded-xl border-2 border-line p-2.5 text-sm"><span className="min-w-0"><span className="block font-black">{x.label || "Unknown device"}{x.active ? " (signed in now)" : ""}</span><span className="block text-xs font-semibold text-muted">First seen {when(x.first)}, last seen {when(x.last)}</span></span><span className="shrink-0 text-xs font-black text-muted">{x.id.slice(0, 6)}</span></li>))}</ul>}</section>
    <section className="card space-y-3"><h2 className="font-black">Usage, last 30 days</h2>
      <div className="flex items-end gap-[3px] h-20">{last30.map((x) => <span key={x.day} title={`${x.day}: ${x.minutes} min`} className="flex-1 rounded-sm bg-[#6A3DE0]" style={{ height: `${Math.max(4, (x.minutes / max) * 100)}%`, opacity: x.minutes ? 1 : 0.2 }} />)}</div>
      <div className="grid grid-cols-4 gap-2 text-center text-xs">{weeks.map((w) => <div key={w.label}><div className="font-black text-sm">{hrs(w.m)}</div><div className="text-muted">{w.label}</div></div>)}</div></section>
    <section className="card space-y-3"><div className="flex items-center justify-between gap-2 flex-wrap"><h2 className="font-black">Where the time goes</h2>
      <div className="flex gap-1">{RANGES.map(([v, l]) => <Link key={v} href={`?r=${v}`} replace scroll={false} className={`px-3 h-8 inline-flex items-center rounded-full text-xs font-black border-2 ${rg === Number(v) ? "bg-[#6A3DE0] border-[#6A3DE0] text-white" : "border-line text-muted"}`}>{l}</Link>)}</div></div>
      {areaList.length === 0 ? <p className="text-sm text-muted font-semibold">No time recorded in this period yet. Time by area is counted from the latest update onward.</p> : <>
        <div className="flex h-4 rounded-full overflow-hidden bg-black/10">{areaList.map(([a, m]) => <span key={a} title={`${a}: ${hrs(m)}`} style={{ width: `${(m / areaTotal) * 100}%`, background: COLORS[a] ?? "#999" }} />)}</div>
        <ul className="space-y-1.5">{areaList.map(([a, m]) => <li key={a} className="flex items-center gap-2 text-sm"><span className="size-3 rounded-sm shrink-0" style={{ background: COLORS[a] ?? "#999" }} /><span className="font-bold flex-1">{a}</span><span className="text-muted">{Math.round((m / areaTotal) * 100)}%</span><span className="font-black w-16 text-right">{hrs(m)}</span></li>)}</ul></>}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-center text-xs">{[["Lessons done", count("Lesson completed")], ["Quizzes", count("Quiz")], ["Videos", count("Video")], ["Library items", count("Library")], ["Games", count("Game")], ["Questions", ansN]].map(([l, n]) => <div key={String(l)} className="rounded-xl bg-snow py-2"><div className="font-black text-base">{n}</div><div className="text-muted">{l}</div></div>)}</div>
      {ansN > 0 && <p className="text-xs text-muted font-semibold">{ansN} questions answered, {Math.round((ansR / ansN) * 100)}% correct.</p>}
    </section>
    {items.length > 0 && <details className="card" open><summary className="font-black cursor-pointer">Most used ({items.length})</summary>
      <ul className="mt-2 max-h-72 overflow-y-auto divide-y divide-line text-sm">{items.map((x) => <li key={x.area + x.label} className="flex items-center gap-2 py-1.5"><span className="size-2.5 rounded-full shrink-0" style={{ background: COLORS[x.area] ?? "#999" }} /><span className="font-bold flex-1 min-w-0 truncate">{x.label}</span><span className="text-muted text-xs shrink-0">{x.area}</span><span className="font-black w-14 text-right shrink-0">{hrs(x.m)}</span></li>)}</ul></details>}
    <details className="card"><summary className="font-black cursor-pointer">Activity log ({evs.length})</summary>
      {evs.length === 0 ? <p className="text-sm text-muted font-semibold mt-2">Nothing recorded in this period.</p> : <div className="mt-2 max-h-80 overflow-y-auto"><table className="w-full text-sm"><thead className="sticky top-0 bg-paper text-left text-xs text-muted"><tr><th className="py-1 pr-2">When</th><th className="pr-2">What</th><th>Item</th></tr></thead><tbody className="divide-y divide-line">{evs.map((e, i) => <tr key={i}><td className="py-1.5 pr-2 whitespace-nowrap text-muted">{stamp(e.at)}</td><td className="pr-2 font-bold whitespace-nowrap">{e.kind}</td><td className="truncate max-w-[10rem]">{e.label}</td></tr>)}</tbody></table></div>}</details>
    <section className="card space-y-2"><h2 className="font-black">Overview</h2>
      <dl className="grid grid-cols-2 gap-y-2 text-sm">
        <dt className="text-muted">Last sign-in</dt><dd className="font-bold text-right">{when(r.last_sign_in)}</dd>
        <dt className="text-muted">Last active</dt><dd className="font-bold text-right">{r.last_ping && Date.now() - new Date(r.last_ping).getTime() < 180000 ? "Online now" : when(r.last_active)}</dd>
        <dt className="text-muted">Joined</dt><dd className="font-bold text-right">{when(r.joined)}</dd>
        <dt className="text-muted">Active days (30)</dt><dd className="font-bold text-right">{r.active_days_30}</dd>
        <dt className="text-muted">XP</dt><dd className="font-bold text-right">{r.xp}</dd>
        <dt className="text-muted">Lessons done</dt><dd className="font-bold text-right">{r.lessons_done}</dd>
        <dt className="text-muted">Sections read</dt><dd className="font-bold text-right">{r.sections_done}</dd>
        <dt className="text-muted">Answers</dt><dd className="font-bold text-right">{r.answers_total}{r.accuracy != null ? ` · ${r.accuracy}%` : ""}</dd>
        <dt className="text-muted">Integrity flags</dt><dd className="font-bold text-right">{r.violations}</dd>
        <dt className="text-muted">Courses</dt><dd className="font-bold text-right">{r.courses.length ? r.courses.join(", ") : "none"}</dd>
        <dt className="text-muted">Working on</dt><dd className="font-bold text-right">{r.current ? `${r.current.module}: ${r.current.lesson}` : "nothing yet"}</dd>
      </dl></section>
    {det.by_module.length > 0 && <section className="card space-y-2"><h2 className="font-black">Progress by module</h2>
      {det.by_module.map((m) => <div key={m.module}><div className="flex justify-between text-sm font-bold"><span>{m.module}</span><span className="text-muted">{m.done}/{m.total}</span></div><div className="h-2 rounded-full bg-black/10 overflow-hidden"><span className="block h-full bg-[#6A3DE0]" style={{ width: `${m.total ? (m.done / m.total) * 100 : 0}%` }} /></div></div>)}</section>}
    {det.recent_lessons.length > 0 && <section className="card space-y-1"><h2 className="font-black">Recent lessons</h2>
      <ul className="text-sm divide-y divide-line">{det.recent_lessons.map((l, i) => <li key={i} className="flex justify-between gap-3 py-1.5"><span className="font-bold">{l.lesson ?? l.title}</span><span className="text-muted whitespace-nowrap">{when(l.at ?? l.completed_at)}</span></li>)}</ul></section>}
    {det.violations.length > 0 && <section className="card space-y-1"><h2 className="font-black">Integrity flags</h2><ul className="text-sm divide-y divide-line">{det.violations.map((v, i) => <li key={i} className="flex justify-between gap-3 py-1.5"><span className="font-bold">{String(v.reason)}</span><span className="text-muted whitespace-nowrap">{when(String(v.at))}</span></li>)}</ul></section>}
  </>);
}
