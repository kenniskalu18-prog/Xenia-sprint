import { requireUser } from "@/lib/session";
import { Avatar } from "@/components/Avatar";

export const metadata = { title: "Audit log" };
type D = { old?: { status?: string; role?: string }; new?: { status?: string; role?: string } };
const NICE: Record<string, string> = { invite_codes: "an invite code", user_roles: "a role", lessons: "a lesson", questions: "a question", modules: "a module", courses: "a course", profiles: "an account", flashcards: "a flashcard", settings: "a setting", awards: "an award", announcements: "an announcement" };
const nice = (e: string) => NICE[e] ?? `a ${e.replace(/_/g, " ").replace(/s$/, "")}`;
function sentence(a: { action: string; entity: string; detail: unknown }) {
  const d = (a.detail ?? {}) as D; const role = d.new?.role ?? d.old?.role; const from = d.old?.status; const to = d.new?.status;
  if (a.entity === "user_roles") return a.action === "DELETE" ? `removed the ${role ?? ""} role` : `gave the ${role ?? ""} role`;
  if (from || to) return `moved ${nice(a.entity)} from ${from ?? "none"} to ${to ?? "none"}`;
  return `${a.action === "INSERT" ? "created" : a.action === "DELETE" ? "deleted" : "changed"} ${nice(a.entity)}`;
}
const tone = (act: string) => (act === "INSERT" ? "var(--color-ok)" : act === "DELETE" ? "var(--color-bad)" : "var(--color-info)");
const day = (t: string) => new Date(t).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", weekday: "long", day: "numeric", month: "long" });
const clock = (t: string) => new Date(t).toLocaleTimeString("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" });

export default async function Audit() {
  const { sb, isAdmin } = await requireUser();
  if (!isAdmin) return <div className="card">Administrators only.</div>;
  const [{ data }, { data: av }] = await Promise.all([
    sb.from("audit_logs").select("id,action,entity,created_at,actor_id,detail").order("id", { ascending: false }).limit(150),
    sb.rpc("admin_avatars"),
  ]);
  const who = (av ?? {}) as Record<string, { avatar: string | null; name: string }>;
  // Several identical entries in a row (a lesson batch published together) become one line with a count.
  const rows: { key: number; act: string; text: string; actor: string | null; at: string; n: number; entity: string }[] = [];
  for (const a of data ?? []) {
    const text = sentence(a); const last = rows[rows.length - 1];
    if (last && last.text === text && last.actor === a.actor_id && last.act === a.action && last.entity === a.entity && Math.abs(new Date(last.at).getTime() - new Date(a.created_at).getTime()) < 120000) { last.n++; continue; }
    rows.push({ key: a.id, act: a.action, text, actor: a.actor_id, at: a.created_at, n: 1, entity: a.entity });
  }
  const groups: { d: string; items: typeof rows }[] = [];
  for (const r of rows) { const d = day(r.at); const g = groups[groups.length - 1]; if (g && g.d === d) g.items.push(r); else groups.push({ d, items: [r] }); }
  return (<div className="space-y-4">
    <header><h1 className="text-2xl font-black">Audit log</h1><p className="text-sm font-semibold text-muted">Who changed what: roles, statuses, invites and settings. Entries cannot be edited or deleted.</p></header>
    {!groups.length && <p className="card text-center font-bold text-muted">No entries yet.</p>}
    {groups.map((g) => (<section key={g.d} className="space-y-2">
      <h2 className="text-xs font-black uppercase tracking-widest text-muted">{g.d}</h2>
      <ul className="rounded-2xl border-2 border-line overflow-hidden divide-y divide-line">{g.items.map((r) => { const w = r.actor ? who[r.actor] : null; return (
        <li key={r.key} className="flex items-center gap-3 px-3 py-3 bg-paper">
          <span className="relative shrink-0"><Avatar avatar={w?.avatar} name={w?.name ?? "System"} size={40} /><span className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-paper" style={{ background: tone(r.act) }} aria-hidden /></span>
          <span className="min-w-0 flex-1 text-sm leading-snug"><b className="font-black">{w?.name ?? "System"}</b> {r.text}{r.n > 1 && <span className="ml-1.5 rounded-full bg-snow px-2 py-0.5 text-xs font-black text-muted">x{r.n}</span>}</span>
          <span className="shrink-0 text-xs font-bold text-muted tabular-nums">{clock(r.at)}</span>
        </li>); })}</ul></section>))}
  </div>);
}
