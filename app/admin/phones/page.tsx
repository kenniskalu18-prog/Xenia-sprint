import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Shared phones" };
export const dynamic = "force-dynamic";
type Acc = { id: string; name: string; username: string; email: string; first: string; suspended: boolean; blocked: boolean };
type Phone = { device: string; label: string; accounts: Acc[] };

async function act(fd: FormData) {
  "use server";
  const { sb } = await requireUser();
  await sb.rpc("admin_phone_action", { p_device: String(fd.get("device")), p_user: String(fd.get("user") || "00000000-0000-0000-0000-000000000000"), p_action: String(fd.get("action")) });
  revalidatePath("/admin/phones");
}
const Btn = ({ device, user, action, label }: { device: string; user?: string; action: string; label: string }) => (
  <form action={act}><input type="hidden" name="device" value={device} /><input type="hidden" name="user" value={user ?? ""} /><input type="hidden" name="action" value={action} /><button className="adm-btn">{label}</button></form>);

export default async function Phones() {
  const { sb } = await requireUser();
  const { data, error } = await sb.rpc("admin_phones");
  if (error) redirect("/admin");
  const phones = (data ?? []) as Phone[];
  return (<>
    <h1 className="text-2xl font-black">Shared phones</h1>
    <p className="text-sm font-semibold text-muted">Phones used by more than one learner account. A phone takes three; a fourth is blocked until you unblock it.</p>
    {!phones.length && <div className="card text-muted">No shared phones.</div>}
    {phones.map((p) => (
      <section key={p.device} className="card space-y-3">
        <div className="flex items-center justify-between gap-3"><h2 className="min-w-0 font-black">{p.label || "Phone"} · {p.accounts.length} accounts</h2><Btn device={p.device} action="suspend_all" label="Suspend all" /></div>
        <ul className="divide-y divide-line">{p.accounts.map((a) => (
          <li key={a.id} className="space-y-1 py-2">
            <div className="font-black">{a.name} <span className="text-muted">@{a.username}</span></div>
            <div className="text-sm font-semibold text-muted break-all">{a.email} · first used {new Date(a.first).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" })}</div>
            <div className="flex flex-wrap items-center gap-2">
              {a.blocked && <span className="chip">Blocked</span>}{a.suspended && <span className="chip">Suspended</span>}
              {(a.blocked || a.suspended) ? <Btn device={p.device} user={a.id} action="unblock" label="Unblock" /> : <Btn device={p.device} user={a.id} action="suspend" label="Suspend" />}
            </div>
          </li>))}</ul>
      </section>))}
  </>);
}
