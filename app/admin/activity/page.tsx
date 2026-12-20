import { requireUser } from "@/lib/session";
import { Stat } from "@/components/ui";
import { ActivityList, type ARow } from "@/components/ActivityList";
import { hrs } from "@/lib/hrs";

export const metadata = { title: "Learner activity" };
export const dynamic = "force-dynamic";
type Base = { id: string; name: string | null; email: string | null; status: string; last_active: string | null; last_ping: string | null; xp: number };
type Sum = { days: { day: string; minutes: number; users: number }[]; per_user: { id: string; d1: number; d7: number; d30: number }[] };

export default async function Activity() {
  const { sb, roles } = await requireUser();
  if (!roles.includes("super_admin")) return <div className="card">Super admin only.</div>;
  const [{ data: a }, { data: u }, { data: av }] = await Promise.all([sb.rpc("admin_activity"), sb.rpc("admin_usage_summary"), sb.rpc("admin_avatars")]);
  const avs = (av ?? {}) as Record<string, { avatar: string | null }>;
  const sum = (u ?? { days: [], per_user: [] }) as Sum;
  const pu = new Map(sum.per_user.map((p) => [p.id, p]));
  const rows: ARow[] = ((a ?? []) as Base[]).map((r) => ({ avatar: avs[r.id]?.avatar ?? null, id: r.id, name: r.name, email: r.email, status: r.status, last_active: r.last_active, last_ping: r.last_ping, xp: r.xp, d1: pu.get(r.id)?.d1 ?? 0, d7: pu.get(r.id)?.d7 ?? 0, d30: pu.get(r.id)?.d30 ?? 0 }));
  const now = Date.now();
  const within = (t: string | null, d: number) => !!t && now - new Date(t).getTime() < d * 864e5;
  const todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
  const dayOf = (n: number) => new Date(new Date(todayKey).getTime() - n * 864e5).toISOString().slice(0, 10);
  const dm = new Map(sum.days.map((d) => [d.day, d.minutes]));
  const days = Array.from({ length: 30 }, (_, i) => { const day = dayOf(29 - i); return { day, minutes: dm.get(day) ?? 0 }; });
  const tot = (n: number) => days.slice(-n).reduce((s, d) => s + d.minutes, 0);
  const max = Math.max(1, ...days.slice(-30).map((d) => d.minutes));
  return (<>
    <h1 className="text-2xl font-black">Learner activity</h1>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat label="Learners" value={rows.length} />
      <Stat label="Active today" value={rows.filter((r) => within(r.last_active, 1)).length} />
      <Stat label="Active (7 days)" value={rows.filter((r) => within(r.last_active, 7)).length} />
      <Stat label="Not seen (7 days+)" value={rows.filter((r) => !within(r.last_active, 7)).length} />
    </div>
    <section className="card space-y-3"><h2 className="font-black">Hours of use, everyone</h2>
      <div className="grid grid-cols-3 gap-2 text-center"><div><div className="text-xl font-black">{hrs(tot(1))}</div><div className="text-xs text-muted">Today</div></div><div><div className="text-xl font-black">{hrs(tot(7))}</div><div className="text-xs text-muted">7 days</div></div><div><div className="text-xl font-black">{hrs(tot(30))}</div><div className="text-xs text-muted">30 days</div></div></div>
      <div className="flex items-end gap-[3px] h-16" aria-label="Minutes per day, last 30 days">{days.slice(-30).map((d) => <span key={d.day} title={`${d.day}: ${d.minutes} min`} className="flex-1 rounded-sm bg-[#6A3DE0]" style={{ height: `${Math.max(4, (d.minutes / max) * 100)}%`, opacity: d.minutes ? 1 : 0.2 }} />)}</div>
      <p className="text-xs text-muted font-semibold">Hours are counted from when each person has the app open and visible. Counting starts from the latest update.</p></section>
    <ActivityList rows={rows} />
  </>);
}
