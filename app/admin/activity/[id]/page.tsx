import Link from "next/link";
import { requireUser } from "@/lib/session";
import { Stat } from "@/components/ui";
import { hrs } from "@/components/ActivityList";

export const dynamic = "force-dynamic";
type Base = { id: string; name: string | null; email: string | null; status: string; joined: string; last_sign_in: string | null; last_active: string | null; xp: number; lessons_done: number; sections_done: number; answers_total: number; accuracy: number | null; active_days_30: number; violations: number; courses: string[]; current: { lesson: string; module: string; at: string } | null };
type Det = { usage: { day: string; minutes: number }[]; recent_lessons: { lesson?: string; title?: string; at?: string; completed_at?: string }[]; by_module: { module: string; done: number; total: number }[]; recent_answers: Record<string, unknown>[]; violations: Record<string, unknown>[] };
const when = (t: string | null | undefined) => t ? new Date(t).toLocaleString("en-GB", { timeZone: "Africa/Lagos", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "never";

export default async function Person({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, roles } = await requireUser();
  if (!roles.includes("super_admin")) return <div className="card">Super admin only.</div>;
  const [{ data: all }, { data: d }] = await Promise.all([sb.rpc("admin_activity"), sb.rpc("admin_user_detail", { p_user: id })]);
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
  return (<>
    <Link href="/admin/activity" className="text-sm font-black text-info">← All learners</Link>
    <header><h1 className="text-2xl font-black">{r.name || "No name"}</h1><p className="text-sm text-muted font-semibold">{r.email}{r.status !== "active" ? ` · ${r.status}` : ""}</p></header>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3"><Stat label="Today" value={hrs(today)} /><Stat label="7 days" value={hrs(sumN(7))} /><Stat label="30 days" value={hrs(sumN(30))} /><Stat label="90 days" value={hrs(sumN(90))} /></div>
    <section className="card space-y-3"><h2 className="font-black">Usage, last 30 days</h2>
      <div className="flex items-end gap-[3px] h-20">{last30.map((x) => <span key={x.day} title={`${x.day}: ${x.minutes} min`} className="flex-1 rounded-sm bg-[#6A3DE0]" style={{ height: `${Math.max(4, (x.minutes / max) * 100)}%`, opacity: x.minutes ? 1 : 0.2 }} />)}</div>
      <div className="grid grid-cols-4 gap-2 text-center text-xs">{weeks.map((w) => <div key={w.label}><div className="font-black text-sm">{hrs(w.m)}</div><div className="text-muted">{w.label}</div></div>)}</div></section>
    <section className="card space-y-2"><h2 className="font-black">Overview</h2>
      <dl className="grid grid-cols-2 gap-y-2 text-sm">
        <dt className="text-muted">Last sign-in</dt><dd className="font-bold text-right">{when(r.last_sign_in)}</dd>
        <dt className="text-muted">Last active</dt><dd className="font-bold text-right">{when(r.last_active)}</dd>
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
